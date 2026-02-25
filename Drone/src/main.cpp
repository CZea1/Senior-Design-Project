#include <iostream>
#include <thread>

#include "led.hpp"

int main(int argc, char *argv[]) {
    (void) argc;
    (void) argv;
    std::cout << "Hello world!" << std::endl;

    LED my_led(25);

    std::cout << "LED is " << (my_led.state() ? "On" : "Off") << std::endl;;

    my_led.on();
    std::cout << "LED is " << (my_led.state() ? "On" : "Off") << std::endl;;

    std::this_thread::sleep_for(std::chrono::seconds(3));
    my_led.off();
    std::cout << "LED is " << (my_led.state() ? "On" : "Off") << std::endl;;


    return 0;
}