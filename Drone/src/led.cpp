#include "led.hpp"
#include "logger.hpp"

#include <map>

LED::LED(int pin) {
    this->pin = pin;
    wiringPiSetupPinType(WPI_PIN_BCM);
    pinMode(pin, OUTPUT);
    off();
}
void LED::on() {
    current_state = true;
    digitalWrite(pin, HIGH);
}
void LED::off() {
    current_state = false;
    digitalWrite(pin, LOW);
}
bool LED::state() {
    return current_state;
}

static inline const std::map<RGBColor, std::string> COLOR_NAMES = {
    {RGBColor::OFF, "off"},
    {RGBColor::RED, "\e[31mred\e[0m"},
    {RGBColor::GREEN, "\e[32mgreen\e[0m"},
    {RGBColor::BLUE, "\e[34mblue\e[0m"},
    {RGBColor::YELLOW, "\e[33myellow\e[0m"},
    {RGBColor::MAGENTA, "\e[35mmagenta\e[0m"},
    {RGBColor::CYAN, "\e[36mcyan\e[0m"},
    {RGBColor::WHITE, "\e[37mwhite\e[0m"}
};

void RGBLED::set(RGBColor color) {
    #ifndef HAS_WIRINGPI
    Logger::info("led", "set color to " + COLOR_NAMES.at(color));
    #endif
    switch (color) {
        case RGBColor::OFF:
            r.off();
            g.off();
            b.off();
            break;
        case RGBColor::RED:
            r.on();
            g.off();
            b.off();
            break;
        case RGBColor::GREEN:
            r.off();
            g.on();
            b.off();
            break;
        case RGBColor::BLUE:
            r.off();
            g.off();
            b.on();
            break;
        case RGBColor::YELLOW:
            r.on();
            g.on();
            b.off();
            break;
        case RGBColor::MAGENTA:
            r.on();
            g.off();
            b.on();
            break;
        case RGBColor::CYAN:
            r.off();
            g.on();
            b.on();
            break;
        case RGBColor::WHITE:
            r.on();
            g.on();
            b.on();
            break;
    }
    this->color = color;
}

RGBColor RGBLED::get_color() {
    return this->color;
}
