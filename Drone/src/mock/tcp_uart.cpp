// this will fail to compile if we haven't used the mocks
#ifndef HAS_WIRINGPI

#include "tcp_uart.hpp"
#include "../logger.hpp"

#include <stdexcept>
#include <fcntl.h>
#include <cstring>
#include <netinet/tcp.h>

FakeUART::FakeUART(std::string host, int port) {
    this->host = host;
    this->port = port;

    recv_buf_size = 1024;
    recv_buf = new char[recv_buf_size];

    Logger::info("fakeuart", "trying to connect to " + host + ":" + std::to_string(port) + "...");

    sock = socket(AF_INET, SOCK_STREAM, 0);
    if (sock < 0) {
        throw std::runtime_error("couldn't create socket");
    }
    
    int flag = 1;
    if (setsockopt(sock, IPPROTO_TCP, TCP_NODELAY, (char *) &flag, sizeof(int)) < 0) {
        Logger::error("fakeuart", "couldn't set TCP_NODELAY");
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

    Logger::info("fakeuart", "connected");

    stop_flag = false;
    recv_thread = std::thread(&FakeUART::handle_recv, this);
}

FakeUART::~FakeUART() {
    stop_flag = true;
    recv_thread.join();
    delete[] recv_buf;
    close(sock);
    Logger::info("fakeuart", "closed connection to " + host + ":" + std::to_string(port));
}

void FakeUART::handle_recv() {
    ssize_t size_read;
    while (!stop_flag) {
        size_read = read(sock, recv_buf, recv_buf_size);
        if (size_read > 0) {
            for (ssize_t i = 0; i < size_read; i++) {
                mock_push_serial_data(recv_buf[i]);
            }
        } else if (size_read < 0 && errno != EWOULDBLOCK && errno != EAGAIN) {
            Logger::error("fakeuart", "socket error: " + std::string(strerror(errno)));
        } else {
            std::this_thread::sleep_for(std::chrono::nanoseconds(100));
        }
    };
}

void FakeUART::handle_flush() {
    std::queue<char> &data = mock_get_serial_write();
    int size = data.size();
    if (size == 0) {
        return;
    }
    char *buf = new char[size];
    for (int i = 0; i < size; i++) {
        buf[i] = data.front();
        data.pop();
    }
    int res = send(sock, buf, size, 0);
    if (res != size) {
        delete[] buf;
        throw std::runtime_error("send mismatch, expected " + std::to_string(size) + " but actually sent " + std::to_string(res));
    }
    delete[] buf;
}

#endif
