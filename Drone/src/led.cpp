#include "led.hpp"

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