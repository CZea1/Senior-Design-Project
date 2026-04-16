#pragma once

#ifdef HAS_WIRINGPI
#include <wiringPi.h>
#else
#include "mock/wiringpi.hpp"
#endif

class LED {
    private:
    int pin;
    bool current_state = false;

    public:
    LED(int pin);
    void on();
    void off();
    bool state();
};