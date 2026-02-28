// this will fail to compile if we haven't used the mocks
#ifndef HAS_WIRINGPI

#include "tcp_uart.hpp"

#include <stdexcept>
#include <iostream>
#include <fcntl.h>
#include <cstring>

FakeUART::FakeUART(std::string host, int port) {
    this->host = host;
    this->port = port;

    recv_buf_size = 1024;
    recv_buf = new char[recv_buf_size];

    std::cout << "[FakeUART] trying to connect to " << host << ":" << std::to_string(port) << "..." << std::endl;

    sock = socket(AF_INET, SOCK_STREAM, 0);
    if (sock < 0) {
        throw std::runtime_error("couldn't create socket");
    }

    conn_addr.sin_family = AF_INET;
    conn_addr.sin_port = htons(port);

    if (inet_pton(AF_INET, host.c_str(), &conn_addr.sin_addr) <= 0) {
        throw std::runtime_error("bad address " + host);
    }

    if (connect(sock, (struct sockaddr *) &conn_addr, sizeof (conn_addr)) < 0) {
        throw std::runtime_error("couldn't connect to " + host + ":" + std::to_string(port));
    }

    int flags = fcntl(sock, F_GETFL, 0);
    fcntl(sock, F_SETFL, flags | O_NONBLOCK);

    std::cout << "[FakeUART] connected" << std::endl;

    stop_flag = false;
    recv_thread = std::thread(&FakeUART::handle_recv, this);
}

FakeUART::~FakeUART() {
    stop_flag = true;
    recv_thread.join();
    delete[] recv_buf;
    close(sock);
    std::cout << "[FakeUART] closed connection to " << host << ":" << std::to_string(port) << std::endl;
}

void FakeUART::handle_recv() {
    ssize_t size_read;
    while (!stop_flag) {
        size_read = read(sock, recv_buf, recv_buf_size);
        if (size_read > 0) {
            for (ssize_t i = 0; i < size_read; i++) {
                mock_push_serial_data(recv_buf[i]);
            }
            std::cout << "[FakeUART] received " << std::to_string(size_read) << " bytes" << std::endl;
        } else if (size_read < 0 && errno != EWOULDBLOCK && errno != EAGAIN) {
            std::cerr << "[FakeUART] socket error: " << strerror(errno) << std::endl;
        } else {
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        }
    };
}

void FakeUART::handle_flush() {
    std::queue<char> data = mock_get_serial_write();
    int size = data.size();
    if (size == 0) {
        std::cout << "[FakeUART] flushed, but no data in the buffer" << std::endl;
        return;
    }
    char buf[size];
    for (int i = 0; i < size; i++) {
        buf[i] = data.front();
        data.pop();
    }
    int res = send(sock, buf, size, 0);
    if (res != size) {
        throw std::runtime_error("send mismatch, expected " + std::to_string(size) + " but actually sent " + std::to_string(res));
    }
    std::cout << "[FakeUART] sent " << std::to_string(res) << " bytes" << std::endl;
}

#endif