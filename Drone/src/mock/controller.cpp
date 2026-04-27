#ifndef HAS_WIRINGPI

#include "controller.hpp"
#include <iostream>

FakeController::FakeController() {
    stop_flag = false;
    mode = NORMAL;
    thread = std::thread(&FakeController::run, this);
}

FakeController::~FakeController() {
    stop_flag = true;
    thread.join();
    std::cout << "[FakeController] stopped" << std::endl;
}

RunMode FakeController::get_mode() {
    return mode;
}

#define HELP_STRING "press" << std::endl \
                    << "    'a' to arm" << std::endl \
                    << "    'd' to disarm" << std::endl \
                    << "    'n' to enter normal flight mode" << std::endl \
                    << "    'g' to enter gcs nav mode" << std::endl;

void FakeController::run() {
    std::cout << "[FakeController] ready" << std::endl;
    std::cout << "[FakeController] " HELP_STRING;

    bool mode_changed = true;
    bool armed = false;
    char in;

    while (true) {
        if (mode_changed) {
            std::cout << "[FakeController] " << (armed ? "armed" : "disarmed") << (mode == NORMAL ? ", normal" : ", gcs nav") << std::endl;
            mode_changed = false;
        }

        if (!(std::cin >> in)) {
            // stdin closed (e.g. no TTY) — just wait
            std::this_thread::sleep_for(std::chrono::seconds(1));
            continue;
        }

        switch (in) {
            case 'a':
                if (armed) {
                    std::cout << "[FakeController] e: already armed" << std::endl;
                } else {
                    armed = true;
                    mode_changed = true;
                }
                break;
            case 'd':
                if (!armed) {
                    std::cout << "[FakeController] e: already disarmed" << std::endl;
                } else {
                    armed = false;
                    mode_changed = true;
                }
                break;
            case 'n':
                if (mode == NORMAL) {
                    std::cout << "[FakeController] e: already in normal flight mode" << std::endl;
                } else {
                    mode = NORMAL;
                    mode_changed = true;
                }
                break;
            case 'g':
                if (mode == GCS_NAV) {
                    std::cout << "[FakeController] e: already in gcs nav flight mode" << std::endl;
                } else {
                    mode = GCS_NAV;
                    mode_changed = true;
                }
                break;
            default:
                std::cout << "[FakeController] e: " HELP_STRING;
                break;
        }

        std::this_thread::sleep_for(std::chrono::milliseconds(500));
    }
}

#endif