#pragma once

#include "data.hpp"
#include "msp.hpp"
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
#include "mock/controller.hpp"
#endif

#ifdef HAS_WIRINGPI
#define NAV_TARGET_REACHED_METERS 2.0
#else
// since the simulator uses a plane, this needs
// a much higher tolerance
#define NAV_TARGET_REACHED_METERS 20.0
#endif

// How long to stay at a waypoint for taking pictures before
// going to the next
#define NAV_IMAGE_WAYPOINT_LOITER_SECONDS 15

class FlightLoop {
    private:
    DataManager &data_manager;
    int fd;
    Camera &camera;
    RGBLED &led;
    #ifndef HAS_WIRINGPI
    FakeController &fake_controller;
    #endif
    int picture_id = -1;
    std::optional<Location> wp255 = std::nullopt;
    int gcs_nav_box_id = -1;
    int nav_wp_box_id = -1;
    
    int take_picture();
    MSP2INAVStatus get_status();
    MSPNavStatus get_nav_status();
    MSP2INAVAnalog get_battery();
    bool preflight();
    std::optional<Location> get_location();
    std::shared_ptr<MSPMessage> drop_until(MSPFunction function);
    void recv();
    void set_waypoint(Location &loc, uint8_t i, bool last, WPAction action);
    bool at_waypoint(Location &current_loc, Location &target_loc);
    bool is_armed(MSP2INAVStatus &status);
    bool is_gcs_nav_enabled(MSP2INAVStatus &status);
    bool is_nav_wp_enabled(MSP2INAVStatus &status);
    void send_mission(FlightConfig &flight_conf, uint8_t starting_wp);
    void log_status(FlightConfig &flight_conf, float time);
    
    public:
    #ifdef HAS_WIRINGPI
    FlightLoop(
        DataManager &data_manager,
        int fd,
        Camera &camera,
        RGBLED &led
    ) : 
        data_manager(data_manager),
        fd(fd),
        camera(camera),
        led(led)
    {}
    #else
    FlightLoop(
        DataManager &data_manager,
        int fd,
        Camera &camera,
        RGBLED &led,
        FakeController &fake_controller
    ) : 
        data_manager(data_manager),
        fd(fd),
        camera(camera),
        led(led),
        fake_controller(fake_controller)
    {}
    #endif
    
    bool run(DroneConfig &drone_conf, FlightConfig &flight_conf);
    void handle_camera(int id);
};
