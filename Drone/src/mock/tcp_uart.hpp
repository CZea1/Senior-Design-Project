#pragma once

#include "wiringpi.hpp"

#include <string>
#include <thread>


class FakeUART {
    private:
    std::string host;
    int port;
    bool stop_flag;
    std::thread recv_thread;
    struct addrinfo info;

    public:
    FakeUART(std::string host, int port);
    ~FakeUART();

    void handle_flush();

    private:
    void handle_recv();
};