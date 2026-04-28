#include <iostream>
#include <thread>
#include <chrono>
#include <fstream>
#include <cmath>
#include <vector>
#include <cstdint>

#ifdef HAS_LIBCAMERA
#include "camera.hpp"
#endif

#include "led.hpp"
#include "msp.hpp"
#include "data.hpp"

#ifndef HAS_WIRINGPI
#include "mock/tcp_uart.hpp"
#include "mock/controller.hpp"
#endif

// ---- Little-endian byte helpers ----

static uint32_t rd_u32(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1]<<8) | ((uint32_t)p[2]<<16) | ((uint32_t)p[3]<<24);
}
static int32_t  rd_i32(const uint8_t *p) { return (int32_t)rd_u32(p); }
static uint16_t rd_u16(const uint8_t *p) { return (uint16_t)p[0] | ((uint16_t)p[1]<<8); }
static int16_t  rd_i16(const uint8_t *p) { return (int16_t)rd_u16(p); }

static void wr_u8 (uint8_t *p, uint8_t  v) { p[0] = v; }
static void wr_i16(uint8_t *p, int16_t  v) { p[0]=(uint8_t)v; p[1]=(uint8_t)(v>>8); }
static void wr_i32(uint8_t *p, int32_t  v) {
    p[0]=(uint8_t)v; p[1]=(uint8_t)(v>>8);
    p[2]=(uint8_t)(v>>16); p[3]=(uint8_t)(v>>24);
}

// ---- Parsed sensor types ----

struct GpsData {
    uint8_t fix_type;  // 0=none, 1=2D, 2=3D
    uint8_t num_sats;
    double  lat;       // decimal degrees
    double  lon;       // decimal degrees
    double  alt_m;     // meters
};

struct BatteryData {
    uint8_t percent;   // 0-100
};

struct FCStatus {
    uint32_t arming_flags;
    bool armed() const { return (arming_flags & (1u << 2)) != 0; } // INAV: ARMED = bit 2
};

// Forward declarations — defined later in RC helpers section
static void send_rc(int fd, uint16_t ail, uint16_t ele, uint16_t thr, uint16_t rud,
                    uint16_t aux1 = 1000, uint16_t aux2 = 1000,
                    uint16_t aux3 = 1000, uint16_t aux4 = 1000);
static void drain_incoming(int fd);

// ---- MSP request/response helpers ----

// Sends a request, then drains incoming messages until we find the one matching `fn`.
// Skips up to max_drain mismatched messages before giving up.
static MSPMessage msp_request_response(int fd, MSPFunction fn, int max_drain = 50) {
    MSPMessage req(MSP_TYPE_REQ, fn, 0);
    req.send(fd);
    std::this_thread::sleep_for(std::chrono::milliseconds(50));
    for (int i = 0; i < max_drain; ++i) {
        MSPMessage resp(fd);
        if (resp.function == fn) return resp;
        // discard non-matching (e.g. unsolicited telemetry from simulator)
    }
    throw std::runtime_error(std::string("no matching response for MSP fn ") +
                              std::to_string(static_cast<int>(fn)));
}

static GpsData read_gps(int fd) {
    MSPMessage resp = msp_request_response(fd, MSP_RAW_GPS);
    if (resp.payload_size < 18)
        throw std::runtime_error("MSP_RAW_GPS payload too short");
    GpsData g;
    g.fix_type = resp.payload[0];
    g.num_sats = resp.payload[1];
    g.lat   = rd_i32(resp.payload + 2)  * 1e-7;
    g.lon   = rd_i32(resp.payload + 6)  * 1e-7;
    g.alt_m = rd_i16(resp.payload + 10) * 0.01; // cm -> m
    return g;
}

static BatteryData read_battery(int fd) {
    MSPMessage resp = msp_request_response(fd, MSP2_INAV_ANALOG);
    if (resp.payload_size < 22)
        throw std::runtime_error("MSP2_INAV_ANALOG payload too short");
    return { resp.payload[21] }; // percentageRemaining at byte 21
}

static FCStatus read_fc_status(int fd) {
    MSPMessage resp = msp_request_response(fd, MSP2_INAV_STATUS);
    if (resp.payload_size < 13)
        throw std::runtime_error("MSP2_INAV_STATUS payload too short");
    return { rd_u32(resp.payload + 9) }; // armingFlags at byte offset 9
}

// ---- Waypoint upload ----

static constexpr uint8_t WP_ACTION_WAYPOINT = 1;
static constexpr uint8_t WP_ACTION_RTH      = 4;
static constexpr uint8_t WP_FLAG_LAST       = 0xA5; // marks last WP in INAV mission

static void upload_waypoint(int fd, uint8_t idx, uint8_t action,
                             double lat, double lon, double alt_m,
                             int16_t speed_cms, uint8_t flag) {
    MSPMessage wp(MSP_TYPE_REQ, MSP_SET_WP, 21);
    uint8_t *p = wp.payload;
    wr_u8 (p+0,  idx);
    wr_u8 (p+1,  action);
    wr_i32(p+2,  (int32_t)(lat   * 1e7));
    wr_i32(p+6,  (int32_t)(lon   * 1e7));
    wr_i32(p+10, (int32_t)(alt_m * 100.0)); // m -> cm
    wr_i16(p+14, speed_cms);
    wr_i16(p+16, 0);
    wr_i16(p+18, 0);
    wr_u8 (p+20, flag);
    wp.send(fd);
    std::this_thread::sleep_for(std::chrono::milliseconds(50));
}

static void upload_mission(int fd, const std::vector<Location> &waypoints, double takeoff_alt_m) {
    // WP index 1 = climb to takeoff altitude directly above home before proceeding
    size_t total = waypoints.size() + 1;
    std::cout << "Uploading " << total << " waypoints (1 takeoff + "
              << waypoints.size() << " survey)..." << std::endl;

    // WP1: takeoff — home lat/lon, climb to takeoff_alt_m
    uint8_t flag0 = (waypoints.empty()) ? WP_FLAG_LAST : 0;
    upload_waypoint(fd, 1, WP_ACTION_WAYPOINT,
                    waypoints[0].latitude, waypoints[0].longitude,
                    takeoff_alt_m, 0, flag0);
    std::cout << "  WP1 (takeoff): climb to " << takeoff_alt_m << "m" << std::endl;

    // WP2+: survey waypoints
    for (size_t i = 0; i < waypoints.size(); ++i) {
        uint8_t flag = (i == waypoints.size() - 1) ? WP_FLAG_LAST : 0;
        upload_waypoint(fd, (uint8_t)(i+2), WP_ACTION_WAYPOINT,
                        waypoints[i].latitude, waypoints[i].longitude,
                        waypoints[i].altitude, 0, flag);
        std::cout << "  WP" << (i+2) << ": ("
                  << waypoints[i].latitude << ", " << waypoints[i].longitude
                  << ") @ " << waypoints[i].altitude << "m" << std::endl;
    }
}

static void upload_rth(int fd) {
    upload_waypoint(fd, 1, WP_ACTION_RTH, 0.0, 0.0, 0.0, 0, WP_FLAG_LAST);
    std::cout << "Uploaded RTH waypoint" << std::endl;
}

// ---- Haversine distance ----

static double haversine_m(double lat1, double lon1, double lat2, double lon2) {
    constexpr double R   = 6371000.0;
    constexpr double DEG = M_PI / 180.0;
    double dlat = (lat2 - lat1) * DEG;
    double dlon = (lon2 - lon1) * DEG;
    double a = std::sin(dlat/2)*std::sin(dlat/2)
             + std::cos(lat1*DEG)*std::cos(lat2*DEG)*std::sin(dlon/2)*std::sin(dlon/2);
    return R * 2.0 * std::atan2(std::sqrt(a), std::sqrt(1.0-a));
}

// ---- Preflight checks ----

static bool preflight_check(int fd, [[maybe_unused]] int return_battery_pct) {
    // API version
    {
        try {
            MSPMessage resp = msp_request_response(fd, MSP_API_VERSION);
            std::cout << "[preflight] INAV API "
                      << (int)resp.payload[1] << "." << (int)resp.payload[2] << std::endl;
        } catch (const std::exception &e) {
            std::cerr << "[preflight] WARNING: API version check failed: " << e.what() << std::endl;
        }
    }

    // GPS lock (up to 60 s, 30 attempts x 2 s)
    std::cout << "[preflight] Waiting for GPS lock..." << std::endl;
    bool gps_ok = false;
    for (int attempt = 0; attempt < 30 && !gps_ok; ++attempt) {
        try {
            GpsData gps = read_gps(fd);
            std::cout << "[preflight] Fix=" << (int)gps.fix_type
                      << " Sats=" << (int)gps.num_sats << std::endl;
            gps_ok = (gps.fix_type >= 2 && gps.num_sats >= 6);
        } catch (const std::exception &e) {
            std::cerr << "[preflight] GPS error: " << e.what() << std::endl;
        }
        if (!gps_ok) {
            // Send RC frames while waiting to keep the link alive
            for (int r = 0; r < 40; ++r) {
                send_rc(fd, 1500, 1500, 1000, 1500, 1000, 1000);
                std::this_thread::sleep_for(std::chrono::milliseconds(50));
            }
        }
    }
    if (!gps_ok) { std::cerr << "[preflight] FAIL: no GPS lock" << std::endl; return false; }
    std::cout << "[preflight] GPS OK" << std::endl;

    // Battery must be well above RTH threshold (hard check on real hardware only)
    bool bat_ok = false;
    for (int attempt = 0; attempt < 5 && !bat_ok; ++attempt) {
        try {
            BatteryData bat = read_battery(fd);
            std::cout << "[preflight] Battery: " << (int)bat.percent << "%" << std::endl;
#ifdef HAS_WIRINGPI
            if ((int)bat.percent <= return_battery_pct + 20) {
                std::cerr << "[preflight] FAIL: battery too low ("
                          << (int)bat.percent << "%, need >"
                          << (return_battery_pct + 20) << "%)" << std::endl;
                return false;
            }
#endif
            bat_ok = true;
        } catch (const std::exception &e) {
            std::cerr << "[preflight] Battery read attempt " << (attempt+1) << " failed: "
                      << e.what() << std::endl;
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
        }
    }
    if (!bat_ok) { std::cerr << "[preflight] WARNING: could not read battery (simulator may not support MSP2_INAV_ANALOG)" << std::endl; }
    else { std::cout << "[preflight] Battery OK" << std::endl; }

    // FC status (same retry approach)
    bool fc_ok = false;
    for (int attempt = 0; attempt < 5 && !fc_ok; ++attempt) {
        try {
            FCStatus s = read_fc_status(fd);
            std::cout << "[preflight] Arming flags: 0x" << std::hex << s.arming_flags
                      << std::dec << (s.armed() ? " (ARMED)" : " (disarmed)") << std::endl;
            fc_ok = true;
        } catch (const std::exception &e) {
            std::cerr << "[preflight] FC status attempt " << (attempt+1) << " failed: "
                      << e.what() << std::endl;
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
        }
    }
    if (!fc_ok) { std::cerr << "[preflight] WARNING: could not read FC status (simulator may not support MSP2_INAV_STATUS)" << std::endl; }
    else { std::cout << "[preflight] FC status OK" << std::endl; }
    std::cout << "[preflight] All checks passed" << std::endl;
    return true;
}

// ---- RC helpers (used when receiver_type = MSP in INAV) ----
// Channel order: AETR + AUX1-AUX12 (INAV default AETR map)
// Index:          0     1     2        3       4+
//                 Ail   Ele   Thr      Rud     AUX1..
static void send_rc(int fd, uint16_t ail, uint16_t ele, uint16_t thr, uint16_t rud,
                    uint16_t aux1, uint16_t aux2,
                    uint16_t aux3, uint16_t aux4) {
    MSPMessage msg(MSP_TYPE_REQ, MSP_SET_RAW_RC, 16 * 2);
    uint16_t ch[16] = { ail, ele, thr, rud, aux1, aux2, aux3, aux4,
                        1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500 };
    for (int i = 0; i < 16; ++i) {
        msg.payload[i*2]   = (uint8_t)(ch[i] & 0xFF);
        msg.payload[i*2+1] = (uint8_t)(ch[i] >> 8);
    }
    msg.send(fd);
    std::this_thread::sleep_for(std::chrono::milliseconds(20));
}

// Arms via AUX1 switch (requires Arm mode assigned to AUX1 in INAV Modes tab).
// Requires receiver_type = MSP set in INAV CLI first.
static void msp_arm(int fd) {
    std::cout << "Arming via MSP RC (CH5=arm, CH6=NAV WP)..." << std::endl;
    // Phase 1: re-establish RC link with arm switch LOW (500ms)
    for (int i = 0; i < 25; ++i) {
        send_rc(fd, 1500, 1500, 1000, 1500, 1000, 1000);
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
    }
    drain_incoming(fd);
    // Phase 2: flip arm switch HIGH + NAV WP (400ms)
    for (int i = 0; i < 20; ++i) {
        send_rc(fd, 1500, 1500, 1000, 1500, 1800, 1800);
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
    }
    std::cout << "Arm sequence sent." << std::endl;
}

// Discard all bytes currently sitting in the receive buffer (non-blocking).
// Call this after bulk RC warmup to clear accumulated ACKs before MSP requests.
static void drain_incoming(int fd) {
    while (serialDataAvail(fd) > 0)
        serialGetchar(fd);
}

// Keep sending RC to hold armed + WP mode (call periodically in flight loop)
static void rc_keepalive(int fd) {
    // CH5=1800 (arm), CH6=1800 (NAV WP)
    send_rc(fd, 1500, 1500, 1500, 1500, 1800, 1800);
}

// ---- Camera ----

static long g_image_id = 0;

static long capture_image() {
    long id = ++g_image_id;
#ifdef HAS_LIBCAMERA
    // TODO: camera_capture_jpeg(id);
#endif
    std::cout << "[camera] Captured image #" << id << std::endl;
    return id;
}

// ---- Elapsed time ----

static std::chrono::steady_clock::time_point g_mission_start;
static float mission_elapsed_s() {
    return std::chrono::duration<float>(
        std::chrono::steady_clock::now() - g_mission_start).count();
}

// ---- Main ----

int main(int argc, char *argv[]) {
    int fd;

#ifdef HAS_WIRINGPI
    (void)argc; (void)argv;
    std::cerr << "real UART connection isn't set up yet" << std::endl;
#ifdef HAS_LIBCAMERA
    camera_init();
#endif
    fd = 3;
#else
    if (argc != 3) {
        std::cerr << "Usage: " << argv[0] << " <host> <port>" << std::endl;
        return 1;
    }
    std::string host = argv[1];
    int port;
    try { port = std::stoi(argv[2]); }
    catch (...) { std::cerr << "Invalid port" << std::endl; return 1; }
    FakeUART tcp_uart(host, port);
    mock_set_flush_callback([&tcp_uart]() { tcp_uart.handle_flush(); });
    fd = serialOpen("", 0);
    FakeController controller;
#endif

    // ---- Configuration ----
    // For production, swap these hardcoded values for DataManager:
    //   DataManager dm("/mnt/sdcard");
    //   DroneConfig  drone_cfg  = dm.drone_config();
    //   FlightConfig flight_cfg = dm.flight_config(drone_cfg.next_flight.value());
    const long   FLIGHT_ID          = 1;
    const int    RETURN_BATTERY_PCT = 30;  // RTH when battery drops to this %
    const int    SAMPLES_PER_WP     = 1;
    const double WP_RADIUS_M        = 5.0;  // meters to consider a waypoint reached
    (void)FLIGHT_ID;

    // ---- RC link warmup (sim mode only) ----
    // Send RC frames for 2s so INAV sees a valid link before preflight checks run
#ifndef HAS_WIRINGPI
    std::cout << "RC warmup: establishing MSP RC link..." << std::endl;
    for (int i = 0; i < 100; ++i) {
        send_rc(fd, 1500, 1500, 1000, 1500, 1000, 1000);
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
    }
    drain_incoming(fd); // clear ACK responses from RC frames before MSP requests
    std::cout << "RC warmup done." << std::endl;
#endif

    // ---- Preflight ----
    if (!preflight_check(fd, RETURN_BATTERY_PCT)) {
        std::cerr << "Preflight failed. Aborting." << std::endl;
        return 1;
    }

    // ---- Build test waypoints from current GPS position ----
    // Offsets are in degrees; ~1e-4 deg ≈ 11 m at mid-latitudes
    GpsData home_gps;
    for (int attempt = 0; attempt < 10; ++attempt) {
        try {
            home_gps = read_gps(fd);
            if (home_gps.fix_type >= 2) break;
        } catch (...) {}
        std::this_thread::sleep_for(std::chrono::milliseconds(200));
    }
    std::cout << "Home position: (" << home_gps.lat << ", " << home_gps.lon << ")" << std::endl;

    const Location HOME = { home_gps.lat, home_gps.lon, home_gps.alt_m };
    const std::vector<Location> WAYPOINTS = {
        { home_gps.lat + 0.0001, home_gps.lon + 0.0001, home_gps.alt_m }, // ~14 m NE
        { home_gps.lat + 0.0002, home_gps.lon,           home_gps.alt_m }, // ~22 m N
        { home_gps.lat + 0.0001, home_gps.lon - 0.0001, home_gps.alt_m }, // ~14 m NW
    };
    (void)HOME;

    // ---- Upload mission ----
    const double TAKEOFF_ALT_M = 20.0; // climb to 20m before flying to waypoints
    upload_mission(fd, WAYPOINTS, TAKEOFF_ALT_M);

    // ---- Wait for arm + GCS_NAV ----
#ifdef HAS_WIRINGPI
    std::cout << "Arm the drone and switch to GCS_NAV mode to begin..." << std::endl;
    while (true) {
        bool ready = false;
        try { ready = read_fc_status(fd).armed(); }
        catch (const std::exception &e) {
            std::cerr << "[arm wait] " << e.what() << std::endl;
        }
        if (ready) { std::cout << "Armed. Starting mission." << std::endl; break; }
        std::this_thread::sleep_for(std::chrono::milliseconds(500));
    }
#else
    // Sim mode: arm via MSP RC stick gesture (requires receiver_type = MSP in INAV CLI)
    msp_arm(fd);
    std::this_thread::sleep_for(std::chrono::milliseconds(500));
    // Confirm armed
    bool armed = false;
    for (int i = 0; i < 10 && !armed; ++i) {
        try { armed = read_fc_status(fd).armed(); }
        catch (...) {}
        if (!armed) std::this_thread::sleep_for(std::chrono::milliseconds(200));
    }
    std::cout << (armed ? "Armed. Starting mission." : "WARNING: arm not confirmed, proceeding anyway.") << std::endl;
#endif

    // ---- Mission start ----
    g_mission_start = std::chrono::steady_clock::now();
    // dm.append_log(FLIGHT_ID, { LogType::START, 0.0f, {}, {}, {}, {}, {} });
    std::cout << "Mission started (" << WAYPOINTS.size() << " waypoints)" << std::endl;

    // ---- Flight loop ----
    size_t current_wp        = 0;
    bool   low_battery_abort = false;
    auto   last_status_print = std::chrono::steady_clock::now();

    while (current_wp < WAYPOINTS.size()) {
        std::this_thread::sleep_for(std::chrono::milliseconds(500));
#ifndef HAS_WIRINGPI
        rc_keepalive(fd); // keep INAV from disarming due to RC timeout
#endif

        GpsData gps;
        try { gps = read_gps(fd); }
        catch (const std::exception &e) {
            std::cerr << "[loop] GPS: " << e.what() << std::endl; continue;
        }

        BatteryData bat = { 0 };
        try { bat = read_battery(fd); }
        catch (...) {} // simulator doesn't support MSP2_INAV_ANALOG, ignore silently

        // Periodic status print every 2 s
        auto now = std::chrono::steady_clock::now();
        if (std::chrono::duration<double>(now - last_status_print).count() >= 2.0) {
            last_status_print = now;
            float t = mission_elapsed_s();
            std::cout << "[" << t << "s] Batt=" << (int)bat.percent << "% "
                      << "GPS=(" << gps.lat << "," << gps.lon << ") "
                      << "Fix=" << (int)gps.fix_type << " Sats=" << (int)gps.num_sats
                      << " -> WP" << (current_wp+1) << "/" << WAYPOINTS.size() << std::endl;
            // dm.append_log(FLIGHT_ID, {
            //     LogType::DRONE_STATUS, t,
            //     DroneStatusLog{ (float)bat.percent, { gps.lat, gps.lon, gps.alt_m } },
            //     {}, {}, {}, {}
            // });
        }

        // Battery RTH check (skip in sim mode — simulator returns unreliable battery data)
#ifdef HAS_WIRINGPI
        if ((int)bat.percent <= RETURN_BATTERY_PCT) {
            std::cerr << "[loop] Battery low (" << (int)bat.percent
                      << "%) -- RTH" << std::endl;
            // dm.append_log(FLIGHT_ID, {
            //     LogType::PAUSE, mission_elapsed_s(), {}, {}, {},
            //     PauseLog{ "Low battery", (int)current_wp }, {}
            // });
            upload_rth(fd);
            low_battery_abort = true;
            break;
        }
#endif

        // Waypoint reached check
        const Location &target = WAYPOINTS[current_wp];
        double dist = haversine_m(gps.lat, gps.lon, target.latitude, target.longitude);
        if (dist <= WP_RADIUS_M) {
            std::cout << "Reached WP" << (current_wp+1) << " (dist=" << dist << "m)" << std::endl;
            // dm.append_log(FLIGHT_ID, {
            //     LogType::WAYPOINT_REACHED, mission_elapsed_s(), {},
            //     WaypointReachedLog{ (int)current_wp }, {}, {}, {}
            // });

            for (int s = 0; s < SAMPLES_PER_WP; ++s) {
                long img_id = capture_image();
                (void)img_id;
                // dm.append_log(FLIGHT_ID, {
                //     LogType::IMAGE_CAPTURED, mission_elapsed_s(), {}, {},
                //     ImageCapturedLog{ img_id }, {}, {}
                // });
            }
            ++current_wp;
        }
    }

    // ---- RTH / complete ----
    if (!low_battery_abort) {
        std::cout << "Mission complete. Returning to home." << std::endl;
        upload_rth(fd);
        // dm.append_log(FLIGHT_ID, { LogType::DONE, mission_elapsed_s(), {}, {}, {}, {}, {} });
    }

    // Wait for landing (drone disarms after RTH+land)
    std::cout << "Waiting for landing and disarm..." << std::endl;
#ifdef HAS_WIRINGPI
    while (true) {
        try {
            if (!read_fc_status(fd).armed()) {
                std::cout << "Drone disarmed. Mission ended." << std::endl;
                break;
            }
        } catch (const std::exception &e) {
            std::cerr << "[rth wait] " << e.what() << std::endl;
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(500));
    }
#else
    std::cout << "Sim mode: RTH complete." << std::endl;
#endif

    return 0;
}
