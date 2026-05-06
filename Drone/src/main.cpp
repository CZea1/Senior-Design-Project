#include <thread>
#include <chrono>
#include <vector>

#include "logger.hpp"
#include "flight_loop.hpp"
#include "data.hpp"
#include "led.hpp"

#ifdef HAS_LIBCAMERA
#include "camera.hpp"
#else
#include "mock/camera.hpp"
#endif

#ifdef HAS_WIRINGPI
#include <wiringPi.h>
#include <wiringSerial.h>
#else
#include "mock/tcp_uart.hpp"
#include "mock/wiringpi.hpp"
#include "mock/controller.hpp"
#endif

#ifdef HAS_WIRINGPI
#define DATA_PATH "/data"
#else
#define DATA_PATH "."
#endif
#define UART_PATH "/dev/ttyAMA0"
#define UART_BAUD 115200
#define LED_PIN_1 10
#define LED_PIN_2 20
#define LED_PIN_3 12

void run_forever() {
    Logger::warn("pilot", "will loop endlessly");
    while (true) {
        std::this_thread::sleep_for(std::chrono::seconds(1));
    }
}

int run(int argc, char *argv[], RGBLED &led) {
    int fd;

    led.set(RGBColor::CYAN);
    
    #ifdef HAS_WIRINGPI
        (void)argc; (void)argv;
        Logger::info("pilot", "opening UART on " UART_PATH ", baud " + std::to_string(UART_BAUD));
        fd = serialOpen(UART_PATH, UART_BAUD);
        Logger::info("pilot", "UART ready");
    #else
        Logger::warn("pilot", "simulator mode enabled");
        if (argc != 3) {
            Logger::error("pilot", "Usage: " + std::string(argv[0]) + " <host> <port>");
            return 1;
        }
        std::string host = argv[1];
        int port;
        try { 
            port = std::stoi(argv[2]); 
        } catch (...) { 
            Logger::error("pilot", "Usage: " + std::string(argv[0]) + " <host> <port>");
            return 1; 
        }
        FakeUART tcp_uart(host, port);
        mock_set_flush_callback([&tcp_uart]() { tcp_uart.handle_flush(); });
        fd = serialOpen("", 0);
        FakeController controller;
    #endif

    // Set up data manager, read config
    Logger::info("pilot", "opening data manager on " + std::string(DATA_PATH));
    DataManager dm(DATA_PATH);
    
    Logger::info("pilot", "reading drone config");
    
    auto drone_conf = dm.drone_config();
    if (!drone_conf.next_flight.has_value()) {
        Logger::error("pilot", "noop: no next flight configured");
        return 2;
    }
    int flight_id = drone_conf.next_flight.value();
    Logger::info("pilot", "loading flight " + std::to_string(flight_id));
    auto flight_conf = dm.flight_config(flight_id);
    Logger::info("pilot", "    waypoints: " + std::to_string(flight_conf.waypoints.size()));
    Logger::info("pilot", "    home: " + std::to_string(flight_conf.home.latitude) + ", " + std::to_string(flight_conf.home.longitude));
    Logger::info("pilot", "    night: " + std::to_string(flight_conf.night));
    
    // Set up camera
    Logger::info("pilot", "setting up camera");
    std::string img_out_path = DATA_PATH "/data/out/" + std::to_string(flight_id) + "/images";
    if (!std::filesystem::exists(img_out_path)) {
        Logger::info("pilot", "creating image output directory: " + img_out_path);
        std::filesystem::create_directories(img_out_path);
    }
    Camera camera(img_out_path);
    
    // Make flight loop
    #ifdef HAS_WIRINGPI
    FlightLoop flight_loop(dm, fd, camera, led);
    #else
    FlightLoop flight_loop(dm, fd, camera, led, controller);
    #endif
    
    camera.set_callback([&flight_loop] (int img_id) {
        flight_loop.handle_camera(img_id);
    });
    
    Logger::info("pilot", "handing off to flight loop");
    bool success = flight_loop.run(drone_conf, flight_conf);
    Logger::info("pilot", "flight loop exited");
    return success ? 0 : 3;
}

int main(int argc, char *argv[]) {
    time_t now = time(nullptr);
    Logger::info("pilot", "starting at " + std::to_string(now));
    RGBLED led(LED_PIN_1, LED_PIN_2, LED_PIN_3);

    int r;
    RGBColor final_color = RGBColor::WHITE;
    try {
        r = run(argc, argv, led);
        // 0 = ok
        // 1 = immediate error (syntax)
        // anything else = error, but run forever
        if (r == 1) return r;
        if (r != 0) {
            Logger::warn("pilot", "run() return code " + std::to_string(r));
            final_color = RGBColor::YELLOW;
        }
    } catch (std::exception &e) {
        Logger::error("pilot", "exception: " + std::string(e.what()));
        final_color = RGBColor::RED;
    }
    led.set(final_color);
    run_forever();

    return 0;
}
