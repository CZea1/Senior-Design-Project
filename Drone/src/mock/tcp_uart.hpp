#pragma once

#include "wiringpi.hpp"

#include <string>
#include <thread>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>

class FakeUART {
    private:
    std::string host;
    int port;
    bool stop_flag;
    std::thread recv_thread;
    sockaddr_in conn_addr;
    int sock;
    char *recv_buf;
    int recv_buf_size;

    public:
    FakeUART(std::string host, int port);
    ~FakeUART();

    void handle_flush();

    private:
    void handle_recv();
};