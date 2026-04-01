#include <iostream>
#include <thread>
#include <chrono>
#include <fstream>

#ifdef HAS_LIBCAMERA
#include "camera.hpp"
#endif

#include "led.hpp"
#include "msp.hpp"

#ifndef HAS_WIRINGPI
#include "mock/tcp_uart.hpp"
#include "mock/controller.hpp"
#endif

int main(int argc, char *argv[]) {
    int fd;
    #ifdef HAS_WIRINGPI
    (void) argc;
    (void) argv;
    std::cerr << "real UART connection isn't set up yet" << std::endl;
    #ifdef HAS_LIBCAMERA
    camera_init(); 
    #endif
    #else
    if (argc != 3) {
        std::cerr << "to use fake UART mode, specify a host and port"
            << " (for example, " << argv[0] << " localhost 1234)" << std::endl;
        return 1;
    }
    std::string host = argv[1];
    std::string port_s = argv[2];
    int port;
    try {
        port = std::stoi(port_s);
    } catch (...) {
        std::cerr << "enter a port as the second argument" << std::endl;
        return 1;
    }

    FakeUART tcp_uart(host, port);
    mock_set_flush_callback([&tcp_uart]() { tcp_uart.handle_flush(); });   
    fd = serialOpen("", 0);

    FakeController controller;
    #endif

    MSPMessage msg(MSPType::MSP_TYPE_REQ, MSPFunction::MSP_API_VERSION, 0);
    msg.send(fd);
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    MSPMessage recv(fd);
    
    std::cout << "MSP protocol version: " << std::to_string(recv.payload[0]) << std::endl;
    std::cout << "INAV API version: " << std::to_string(recv.payload[1]) << "." << std::to_string(recv.payload[2]) << std::endl;

    std::string host = argv[1];
    std::string port_s = argv[2];
    int port;
    try {
        port = std::stoi(port_s);
    } catch (...) {
        std::cerr << "enter a port as the second argument" << std::endl;
        return 1;
    }

    FakeUART tcp_uart(host, port);
    mock_set_flush_callback([&tcp_uart]() { tcp_uart.handle_flush(); });   
    fd = serialOpen("", 0);
    #endif


    MSPMessage msg(MSPType::MSP_TYPE_REQ, MSPFunction::MSP_API_VERSION, 0);
    msg.send(fd);
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    MSPMessage recv(fd);
    
    std::cout << "MSP protocol version: " << std::to_string(recv.payload[0]) << std::endl;
    std::cout << "INAV API version: " << std::to_string(recv.payload[1]) << "." << std::to_string(recv.payload[2]) << std::endl;

    return 0;
}
