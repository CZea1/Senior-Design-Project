#include <cstring>
#include <memory>
#ifndef HAS_WIRINGPI

#include "controller.hpp"
#include "../logger.hpp"
#include "../msp.hpp"

#include <iostream>

FakeController::FakeController() {
    stop_flag = false;
    thread = std::thread(&FakeController::run, this);
}

FakeController::~FakeController() {
    stop_flag = true;
    thread.join();
    Logger::info("fakecontroller", "stopped");
}

void FakeController::send(int fd) {
    uint16_t *channels = new uint16_t[CHANNEL_ARRAY_SIZE]{};
    for (size_t i = 0; i < CHANNEL_ARRAY_SIZE; i++) {
        channels[i] = CHANNEL_VAL_DEFAULT;
    }
    channels[CHANNEL_THROTTLE - 1] = throttle ? CHANNEL_THROTTLE_VAL_ON : CHANNEL_THROTTLE_VAL_OFF;
    channels[CHANNEL_LAUNCH - 1] = launch ? CHANNEL_VAL_ON : CHANNEL_VAL_OFF;
    channels[CHANNEL_NAV_MODE - 1] = nav ? CHANNEL_VAL_ON : CHANNEL_VAL_OFF;
    channels[CHANNEL_ARM - 1] = armed ? CHANNEL_VAL_ON : CHANNEL_VAL_OFF;
    
    size_t arr_size = CHANNEL_ARRAY_SIZE * sizeof(uint16_t);
    MSPMessage rc_out(
        MSPType::MSP_TYPE_REQ,
        MSPFunction::MSP_SET_RAW_RC,
        arr_size
    );
    std::memcpy(rc_out.payload, channels, arr_size);
    delete[] channels;
    rc_out.send(fd);
    std::shared_ptr<MSPMessage> in;
    while (!in || in->function != MSPFunction::MSP_SET_RAW_RC) {
        in = std::make_shared<MSPMessage>(fd);
    }
    if (in->type != MSP_TYPE_RESP) {
        throw std::runtime_error("invalid RC response");
    }
}

void log_usage(LogLevel level) {
    Logger::log(level, "fakecontroller", "    'a' for arm");
    Logger::log(level, "fakecontroller", "    't' for throttle");
    Logger::log(level, "fakecontroller", "    'l' for NAV LAUNCH");
    Logger::log(level, "fakecontroller", "    'n' for NAV WP");
    Logger::log(level, "fakecontroller", "    to fly, you would:");
    Logger::log(level, "fakecontroller", "      - turn on NAV LAUNCH");
    Logger::log(level, "fakecontroller", "      - arm");
    Logger::log(level, "fakecontroller", "      - turn on throttle");
    Logger::log(level, "fakecontroller", "      - wait for plane to get in the air");
    Logger::log(level, "fakecontroller", "      - turn on NAV WP");
}

void FakeController::run() {
    Logger::info("fakecontroller", "ready");
    log_usage(LogLevel::INFO);

    bool mode_changed = true;
    char in;
    armed = false;
    launch = false;
    throttle = false;
    nav = false;

    while (true) {
        if (mode_changed) {
            Logger::info(
                "fakecontroller", 
                std::string(armed ? "armed" : "disarmed") + ", " 
                + (throttle ? "throttle" : "no throttle") + ", " 
                + (launch ? "launch" : "no launch") + ", " 
                + (nav ? "nav" : "no nav"));
            mode_changed = false;
        }

        if (!(std::cin >> in)) {
            std::this_thread::sleep_for(std::chrono::seconds(1));
            continue;
        }

        switch (in) {
            case 'a':
                armed = !armed;
                mode_changed = true;
                break;
            case 'l':
                launch = !launch;
                mode_changed = true;
                break;
            case 'n':
                nav = !nav;
                mode_changed = true;
                break;
            case 't':
                throttle = !throttle;
                mode_changed = true;
                break;
            default:
                Logger::warn("fakecontroller", "invalid input");
                log_usage(LogLevel::WARNING);
                break;
        }

        std::this_thread::sleep_for(std::chrono::milliseconds(500));
    }
}

#endif
