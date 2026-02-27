#ifndef HAS_WIRINGPI

#include "tcp_uart.hpp"


FakeUART::FakeUART(std::string host, int port) {
    this->host = host;
    this->port = port;

    stop_flag = false;
    recv_thread = std::thread(&handle_recv, this);
}

FakeUART::~FakeUART() {
    stop_flag = true;
    recv_thread.join();
}

void FakeUART::handle_recv() {

}

void FakeUART::handle_flush() {
    std::queue<char> data = mock_get_serial_write();
    int size = data.size();
    if (size == 0) return;
    char buf[size];
    for (int i = 0; i < size; i++) {
        buf[i] = data.front();
        data.pop();
    }
    // TODO: send TCP
}



#endif