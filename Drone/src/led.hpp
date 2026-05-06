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

enum RGBColor {
    OFF,
    RED,
    GREEN,
    BLUE,
    YELLOW,
    MAGENTA,
    CYAN,
    WHITE
};

class RGBLED {
    private:
    LED r, g, b;
    RGBColor color = RGBColor::OFF;

    public:
    RGBLED(int pin_r, int pin_g, int pin_b) : r(pin_r), g(pin_g), b(pin_b) {
        set(RGBColor::OFF);
    }
    void set(RGBColor color);
    RGBColor get_color();
};
