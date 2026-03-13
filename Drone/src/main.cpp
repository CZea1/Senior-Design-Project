#include <iostream>
#include <thread>

#ifdef HAS_LIBCAMERA
#include "camera.hpp"
#endif

#include "led.hpp"

// int main(int argc, char *argv[]) {
//     (void) argc;
//     (void) argv;
//     std::cout << "Hello world!" << std::endl;

    #ifdef HAS_LIBCAMERA
    camera_init(); 
    #endif
    

    LED my_led(25);

//     std::cout << "LED is " << (my_led.state() ? "On" : "Off") << std::endl;;

//     while (1) {
//     	my_led.on();
//     	//std::cout << "LED is " << (my_led.state() ? "On" : "Off") << std::endl;;
// 	std::this_thread::sleep_for(std::chrono::milliseconds(50));

//     	//std::this_thread::sleep_for(std::chrono::seconds(3));
//     	my_led.off();
// 	std::this_thread::sleep_for(std::chrono::milliseconds(50));
//     	//std::cout << "LED is " << (my_led.state() ? "On" : "Off") << std::endl;;
//     }

//     return 0;
// }
