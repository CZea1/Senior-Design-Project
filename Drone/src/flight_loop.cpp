#include "flight_loop.hpp"
#include "data.hpp"
#include "msp.hpp"
#include "logger.hpp"

#include <thread>
#include <chrono>

#define PICTURE_WAIT_MS 50
#define PICTURE_TIMEOUT_MS 1000

#define LOOP_WAIT_MS 100
#define DRONE_STATUS_LOG_INTERVAL 5000
#define PREFLIGHT_GPS_FIX_TIMEOUT_MS 60000

#define TIME_SINCE(time) (std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - time).count() / 1000.0f)

// byte helpers
#define ENDIAN(val) (std::endian::native == std::endian::big ? std::byteswap(val) : (val))

std::shared_ptr<MSPMessage> FlightLoop::drop_until(MSPFunction function) {
    std::shared_ptr<MSPMessage> in;
    while (!in || in->function != function) {
        in = std::make_shared<MSPMessage>(fd);
    }
    return in;
}

std::optional<Location> FlightLoop::get_location() {
    MSPMessage location_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_RAW_GPS,
        0
    );
    
    location_out.send(fd);
    
    std::shared_ptr<MSPMessage> in = drop_until(MSPFunction::MSP_RAW_GPS);
    MSPRawGPS *gps = (MSPRawGPS *)(in->payload);
    if (gps->fixType == 0) {
        return std::nullopt;
    }
    double latitude = ENDIAN(gps->latitude) * 1e-7;
    double longitude = ENDIAN(gps->longitude) * 1e-7;
    MSPMessage altitude_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_ALTITUDE,
        0
    );
    
    altitude_out.send(fd);
    
    in = drop_until(MSPFunction::MSP_ALTITUDE);
    MSPAltitude *alt = (MSPAltitude *)(in->payload);
    return Location{
        .latitude = latitude,
        .longitude = longitude,
        .altitude = ENDIAN(alt->estimatedAltitude) * 1e-2,
    };
}

MSP2INAVStatus FlightLoop::get_status() {
    MSPMessage inav_status_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP2_INAV_STATUS,
        0
    );
    
    inav_status_out.send(fd);
    
    std::shared_ptr<MSPMessage> in = drop_until(MSPFunction::MSP2_INAV_STATUS);
    return *(MSP2INAVStatus *)(in->payload);
}

MSPNavStatus FlightLoop::get_nav_status() {
    MSPMessage inav_status_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_NAV_STATUS,
        0
    );
    
    inav_status_out.send(fd);
    
    std::shared_ptr<MSPMessage> in = drop_until(MSPFunction::MSP_NAV_STATUS);
    return *(MSPNavStatus *)(in->payload);
}

MSP2INAVAnalog FlightLoop::get_battery() {
    MSPMessage inav_status_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP2_INAV_ANALOG,
        0
    );
    
    inav_status_out.send(fd);
    
    std::shared_ptr<MSPMessage> in = drop_until(MSPFunction::MSP2_INAV_ANALOG);
    return *(MSP2INAVAnalog *)(in->payload);
}

bool FlightLoop::is_armed(MSP2INAVStatus &status) {
    return (status.armingFlags & (1 << 2)) != 0;
}

bool FlightLoop::is_gcs_nav_enabled(MSP2INAVStatus &status) {
    // GCS NAV mode is bit index 22 in this array
    return (status.activeModes & (1ULL << gcs_nav_box_id)) != 0;
}

bool FlightLoop::is_nav_wp_enabled(MSP2INAVStatus &status) {
    return (status.activeModes & (1ULL << nav_wp_box_id)) != 0;
}

bool FlightLoop::preflight() {
    MSPMessage api_version_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_API_VERSION,
        0
    );
    
    api_version_out.send(fd);
    
    std::shared_ptr<MSPMessage> in = drop_until(MSPFunction::MSP_API_VERSION);
    MSPAPIVersion *ver = (MSPAPIVersion *)(in->payload);
    Logger::info("flight_loop", "preflight: MSP "
        + std::to_string((int) ver->mspProtocolVersion) + ", INAV " 
        + std::to_string((int) ver->apiVersionMajor) + "." 
        + std::to_string((int) ver->apiVersionMinor));
    
    // grab box mode for GCS NAV (permanentId=31)
    // https://github.com/iNavFlight/inav/blob/76809d7f11deb08faccdd3d593d84fa67f2bf791/src/main/fc/fc_msp_box.c#L75
    MSPMessage box_mode_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_BOXIDS,
        0
    );
    box_mode_out.send(fd);
    
    std::shared_ptr<MSPMessage> box_mode_in = drop_until(MSPFunction::MSP_BOXIDS);
    for (int i = 0; i < box_mode_in->payload_size; i++) {
        uint8_t box_id = box_mode_in->payload[i];
        if (box_id == 31) {
            Logger::info("flight_loop", "gcs nav is flag " + std::to_string(i));
            gcs_nav_box_id = i;
        }
        if (box_id == 28) {
            Logger::info("flight_loop", "nav wp is flag " + std::to_string(i));
            nav_wp_box_id = i;
        }
    }
    if (gcs_nav_box_id < 0) {
        throw std::runtime_error("gcs nav box id not found (disabled?)");
    }
    if (nav_wp_box_id < 0) {
        throw std::runtime_error("nav wp box id not found (disabled?)");
    }
    
    auto now = std::chrono::system_clock::now();
    Logger::info("flight_loop", "preflight: waiting for GPS fix");
    std::optional<Location> location;
    while (true) {
        location = get_location();
        if (location.has_value()) break;
        auto elapsed = std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::system_clock::now() - now).count();
        if (elapsed > PREFLIGHT_GPS_FIX_TIMEOUT_MS) {
            Logger::error("flight_loop", "preflight: no GPS fix after " + std::to_string(elapsed) + "ms");
            return false;
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(LOOP_WAIT_MS));
    }
    Logger::info(
        "flight_loop", 
        "preflight: GPS fix at " + std::to_string(location->latitude) 
        + ", " + std::to_string(location->longitude) 
        + ", altitude " + std::to_string(location->altitude));
    
    // must be unarmed
    MSP2INAVStatus status = get_status();
    if (is_armed(status)) {
        Logger::error("flight_loop", "preflight: drone is already armed");
        return false;
    }
    
    // should be impossible
    // don't think INAV lets you turn this on if unarmed
    if (is_gcs_nav_enabled(status)) {
        Logger::error("flight_loop", "preflight: drone is already in GCS NAV");
        return false;
    }
    
    return true;
}

int FlightLoop::take_picture() {
    if (picture_id != -1) {
        Logger::warn("flight_loop", "lost un-acked picture: " + std::to_string(picture_id));
    }
    picture_id = -1;
    camera.take_picture();
    int waited_for = 0;
    while (picture_id < 0) {
        std::this_thread::sleep_for(std::chrono::milliseconds(PICTURE_WAIT_MS));
        waited_for += PICTURE_WAIT_MS;
        if (waited_for >= PICTURE_TIMEOUT_MS) {
            Logger::warn("flight_loop", "take_picture timed out after " + std::to_string(waited_for) + "ms");
            return -1;
        }
    }
    int id = picture_id;
    picture_id = -1;
    Logger::info("flight_loop", "got picture: " + std::to_string(id));
    return id;
}

void FlightLoop::handle_camera(int img_id) {
    picture_id = img_id;
}

void FlightLoop::set_waypoint(Location &loc, uint8_t i, bool last, WPAction action) {
    uint8_t flag = last ? 0xA5 : 0; // last = 0xA5
    int16_t param1 = 0;
    if (action == WPAction::HOLD_TIME) {
        param1 = NAV_IMAGE_WAYPOINT_LOITER_SECONDS;
    }
    MSPSetWP wp = {
        .waypointIndex = i,
        .action = static_cast<uint8_t>(action), // waypoint / RTH
        .latitude = static_cast<int32_t>(loc.latitude * 1e7),
        .longitude = static_cast<int32_t>(loc.longitude * 1e7),
        .altitude = static_cast<int32_t>(loc.altitude * 1e2),
        .param1 = param1,
        .param2 = 0,
        .param3 = 0,
        .flag = flag,
    };    
    
    MSPMessage msg(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_SET_WP,
        sizeof(wp)
    );
    std::memcpy(msg.payload, &wp, sizeof(wp));
    msg.log_payload();
    
    msg.send(fd);
    
    auto resp = drop_until(MSPFunction::MSP_SET_WP);
    if (resp->type != MSPType::MSP_TYPE_RESP) {
        throw std::runtime_error("set_waypoint: unsuccessful");
    }
    
    // verify it got set properly
    // using magic WP255, we verify the target location with WP254
    // otherwise, check directly
    uint8_t verify_index = i == 255 ? 254 : i;
    MSPWPRequest wp_req = {
        .waypointIndex = verify_index,
    };
    MSPMessage verify_msg(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_WP,
        sizeof(wp_req)
    );
    std::memcpy(verify_msg.payload, &wp_req, sizeof(wp_req));
    verify_msg.send(fd);
    auto verify_resp = drop_until(MSPFunction::MSP_WP);
    if (verify_resp->type != MSPType::MSP_TYPE_RESP) {
        throw std::runtime_error("set_waypoint: verify request failed");
    }
    MSPWPReply wp_reply;
    std::memcpy(&wp_reply, verify_resp->payload, sizeof(wp_reply));
    if (wp_reply.action != wp.action || wp_reply.latitude != wp.latitude || wp_reply.longitude != wp.longitude || wp_reply.altitude != wp.altitude) {
        Logger::error("flight_loop", "set_waypoint index = " + std::to_string(wp_reply.waypointIndex) + " expected " + std::to_string(verify_index));
        Logger::error("flight_loop", "set_waypoint action = " + std::to_string(wp_reply.action) + " expected " + std::to_string(wp.action));
        Logger::error("flight_loop", "set_waypoint latitude = " + std::to_string(wp_reply.latitude) + " expected " + std::to_string(wp.latitude));
        Logger::error("flight_loop", "set_waypoint longitude = " + std::to_string(wp_reply.longitude) + " expected " + std::to_string(wp.longitude));
        Logger::error("flight_loop", "set_waypoint altitude = " + std::to_string(wp_reply.altitude) + " expected " + std::to_string(wp.altitude));
    }
}

void FlightLoop::send_mission(FlightConfig &flight_conf, uint8_t starting_wp) {
    // Get mission info
    MSPMessage wp_info(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_WP_GETINFO,
        0
    );
    wp_info.send(fd);
    std::shared_ptr<MSPMessage> wp_info_reply = drop_until(MSPFunction::MSP_WP_GETINFO);
    MSPWPGetInfo *wp_info_data = (MSPWPGetInfo *) wp_info_reply->payload;
    uint8_t max_waypoints = wp_info_data->maxWaypoints;
    
    uint8_t wp = 1;
    // First, go straight to the home position
    // We don't really have to hold here, but I think it's good to wait here in case
    // it's going to go to an unsafe position (ie, altitude too low) before starting
    set_waypoint(flight_conf.home, wp++, false, WPAction::HOLD_TIME);

    // Send the remaining waypoints
    // We can only send up to max_waypoints.
    // The flight loop will need to be resilient enough to figure out if we didn't hit
    // all the waypoints and send a PAUSE log rather than DONE.
    bool last;
    for (uint8_t i = starting_wp; i < flight_conf.waypoints.size(); i++) {
        last = false;
        if (wp == max_waypoints) last = true;
        if (i == flight_conf.waypoints.size() - 1) last = true;

        set_waypoint(flight_conf.waypoints[i], wp++, last, last ? WPAction::RTH : WPAction::HOLD_TIME);

        if (wp == max_waypoints) {
            Logger::info("flight_loop", "hit max_waypoints of " + std::to_string(max_waypoints) + ", this mission is partial");
            break;
        }
    }
    Logger::info("flight_loop", "wrote " + std::to_string(wp - 1) + " waypoints");
    // Verify validity
    MSPMessage wp_info_check(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_WP_GETINFO,
        0
    );
    wp_info.send(fd);
    std::shared_ptr<MSPMessage> wp_info_check_reply = drop_until(MSPFunction::MSP_WP_GETINFO);
    MSPWPGetInfo *wp_info_check_data = (MSPWPGetInfo *) wp_info_check_reply->payload;
    if (!wp_info_check_data->missionValid) {
        throw std::runtime_error("mission was marked invalid");
    }
    if (wp_info_check_data->waypointCount != wp - 1) {
        throw std::runtime_error("fewer waypoints than configured are in the flight plan");
    }
    Logger::info("flight_loop", "mission is valid");
}

static double distance_within(Location &loc1, Location &loc2, double dist) {
    return pow(loc1.latitude - loc2.latitude, 2) + pow(loc1.longitude - loc2.longitude, 2) <= pow(dist, 2);
}

bool FlightLoop::at_waypoint(Location &current_loc, Location &target_loc) {
    return distance_within(current_loc, target_loc, NAV_TARGET_REACHED_METERS);
}

void FlightLoop::log_status(FlightConfig &flight_conf, float time) {
    auto loc = get_location();
    if (!loc) {
        Logger::warn("flight_loop", "location not available, skipping log");
        return;
    }
    MSP2INAVAnalog battery = get_battery();
    data_manager.append_log(
        flight_conf.flight_id,
        Log{
            .type = LogType::DRONE_STATUS,
            .time = time,
            .drone_status = DroneStatusLog{
                .battery = battery.percentageRemaining / 100.0f,
                .location = loc.value()
            }
        }
    );
}

bool FlightLoop::run(DroneConfig &drone_conf, FlightConfig &flight_conf) {
    /*
     * Procedure:
     * - Pre-arm checks
     *      - Make sure we have a good INAV connection 
     *      - Make sure API version matches what we expect
     *      - Check battery percentage
     * - Blink the LED
     * - Loop until the drone becomes armed
     * - Send the first waypoint
     * - Turn LED solid
     * - Wait until first waypoint reached
     * - Loop
     *      - Read in all messages
     *          - If GCS NAV is not on, break (user cancelled)
     *          - Drone status: if battery percentage under minimum, RTH
     *          - Drone status: if target position is reached
     *              - Take pictures
     *              - If has another waypoint, send next waypoint
     *              - Else, we're done, RTH
     *      - If 1s elapsed and sim mode:
     *          - Send FakeController RC data
     * 
     * RTH routine:
     * - Break from flight loop
     * - Set WP to home
     * - Wait for arrival
     * - Once there, blink LED
     * - Exit
     * 
     * How the user would use the drone:
     * - Power on the drone
     * - Wait for status LED to start blinking
     * - Arm with RC
     * - Wait for status LED to turn solid
     * - Turn on GCS NAV with RC
     * - Drone takes off and does its thing
     *   - Turn off GCS NAV with RC to abort
     *   - Otherwise, wait for it to come home
     * - Disarm
     * - Wait for status LED to start blinking
     * - Pi will shut down, wait status LED to shut off
     */
    (void) drone_conf;
    (void) flight_conf;
    
    if (!preflight()) {
        Logger::error("flight_loop", "preflight checks failed");
        return false;
    }
    Logger::info("flight_loop", "preflight checks passed");

    // determine if this is a resumed flight
    auto status = data_manager.flight_status(flight_conf.flight_id);
    if (status.done) {
        Logger::error("flight_loop", "configured flight is already complete");
        return false;
    }

    uint8_t first_wp = status.next_waypoint;
    Logger::info("flight_loop", "beginning mission at waypoint " + std::to_string(first_wp));
    send_mission(flight_conf, first_wp);
    
    led.set(RGBColor::GREEN);
    
    Logger::info("flight_loop", "waiting for arm");
    int last_check_ms = 0;
    while (true) {
        #ifndef HAS_WIRINGPI
        fake_controller.send(fd);
        #endif
        
        if (last_check_ms >= 1000) {
            MSP2INAVStatus status = get_status();
            if (is_armed(status)) {
                break;
            }
            last_check_ms = 0;
        }
        
        last_check_ms += LOOP_WAIT_MS;
        std::this_thread::sleep_for(std::chrono::milliseconds(LOOP_WAIT_MS));
    }
    Logger::info("flight_loop", "armed");
    
    Logger::info("flight_loop", "waiting for nav wp mode");
    while (true) {
        #ifndef HAS_WIRINGPI
        fake_controller.send(fd);
        #endif
        
        MSP2INAVStatus status = get_status();
        if (is_nav_wp_enabled(status)) {
            break;
        }
        
        std::this_thread::sleep_for(std::chrono::milliseconds(LOOP_WAIT_MS));
    }
    Logger::info("flight_loop", "nav wp enabled");

    led.set(RGBColor::BLUE);
    auto begin_time = std::chrono::steady_clock::now();

    data_manager.append_log(
        flight_conf.flight_id,
        Log{
            .type = LogType::START,
            .time = TIME_SINCE(begin_time)
        }
    );
    
    bool first_run = true;
    MSPNavStatus current_status = {
        .navMode = 0,
        .navState = 0,
        .activeWpAction = 0,
        .activeWpNumber = 0,
        .navError = 0,
        .targetHeading = 0
    };
    int status_log_ms = 0;
    while (true) {
        #ifndef HAS_WIRINGPI
        fake_controller.send(fd);
        #endif
        
        MSPNavStatus status = get_nav_status();
        if (first_run || status.navMode != current_status.navMode) {
            current_status.navMode = status.navMode;
            if (status.navMode == 2) {
                // RTH
                data_manager.append_log(
                    flight_conf.flight_id,
                    Log{
                        .type = LogType::DONE,
                        .time = TIME_SINCE(begin_time)
                    }
                );
                Logger::info("flight_loop", "nav complete");
                break;
            }
            
            Logger::info("flight_loop", "nav mode: " + std::string(NAV_SYSTEM_MODE_STRINGS.at(status.navMode)));
        }
        if (first_run || status.navState != current_status.navState) {
            current_status.navState = status.navState;
            if (current_status.navState == 4 && status.activeWpNumber > 0) { 
                // HOLD_TIMED
                int target_wp = status.activeWpNumber - 1;
                Logger::info("flight_loop", "arrived at waypoint " + std::to_string(target_wp));
                data_manager.append_log(
                    flight_conf.flight_id,
                    Log{
                        .type = LogType::WAYPOINT_REACHED,
                        .time = TIME_SINCE(begin_time),
                        .waypoint_reached = WaypointReachedLog{
                            .waypoint_i = target_wp
                        }
                    }
                );
                Logger::info("flight_loop", "taking pictures");
                for (int i = 0; i < drone_conf.samples; i++) {
                    int img_id = take_picture();
                    data_manager.append_log(
                        flight_conf.flight_id,
                        Log{
                            .type = LogType::IMAGE_CAPTURED,
                            .time = TIME_SINCE(begin_time),
                            .image_captured = ImageCapturedLog{
                                .id = img_id
                            }
                        }
                    );
                    Logger::info("flight_loop", "picture " + std::to_string(img_id) + " taken for waypoint " + std::to_string(target_wp));
                }
            }
        }
        if (first_run || status.activeWpAction != current_status.activeWpAction) {
            Logger::info("flight_loop", "active wp action: " + std::string(NAV_WAYPOINT_ACTION_STRINGS.at(status.activeWpAction)));
            current_status.activeWpAction = status.activeWpAction;
        }
        if (first_run || status.activeWpNumber != current_status.activeWpNumber) {
            Logger::info("flight_loop", "active wp number: " + std::to_string(status.activeWpNumber));
            current_status.activeWpNumber = status.activeWpNumber;
        }
        if (first_run || status.navError != current_status.navError) {
            if (status.navError != 0)
                Logger::info("flight_loop", "nav error: " + std::string(NAV_SYSTEM_ERROR_STRINGS.at(status.navError)));
            current_status.navError = status.navError;
        }

        if (status_log_ms >= DRONE_STATUS_LOG_INTERVAL) {
            log_status(flight_conf, TIME_SINCE(begin_time));
            status_log_ms = 0;
        }
        
        first_run = false;
        
        std::this_thread::sleep_for(std::chrono::milliseconds(LOOP_WAIT_MS));
        status_log_ms += LOOP_WAIT_MS;
    }

    Logger::info("flight_loop", "done, waiting for disarm");
    
    while (true) {
        #ifndef HAS_WIRINGPI
        fake_controller.send(fd);
        #endif

        if (last_check_ms >= 1000) {
            MSP2INAVStatus status = get_status();
            if (!is_armed(status)) {
                break;
            }
            last_check_ms = 0;
        }
        
        if (status_log_ms >= DRONE_STATUS_LOG_INTERVAL) {
            log_status(flight_conf, TIME_SINCE(begin_time));
            status_log_ms = 0;
        }
        
        last_check_ms += LOOP_WAIT_MS;
        status_log_ms += LOOP_WAIT_MS;
        std::this_thread::sleep_for(std::chrono::milliseconds(LOOP_WAIT_MS));
    }

    
    data_manager.append_log(
        flight_conf.flight_id,
        Log{
            .type = LogType::STOP,
            .time = TIME_SINCE(begin_time)
        }
    );
    Logger::info("flight_loop", "disarmed, done");
    // we should shut down the Pi at this point, if it's on a Pi,
    // to prevent data loss when the power's unplugged
    // not implementing since we're using XPlane right now
    
    return true;
}
