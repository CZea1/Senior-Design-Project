#ifndef HAS_WIRINGPI

#include "wiringpi.hpp"

#include <queue>
#include <cstdio>
#include <cerrno>
#include <cstdarg>
#include <set>
#include <map>
#include <functional>
#include <iostream>
#include <mutex>
#include <condition_variable>
#include <chrono>

static std::queue<char> serial_read;
static std::mutex serial_read_mutex;
static std::condition_variable serial_read_cv;
static std::queue<char> serial_write;
static bool open = false;
static std::function<void()> flush_callback = nullptr;

void mock_push_serial_data(char data) {
    {
        std::lock_guard<std::mutex> lock(serial_read_mutex);
        serial_read.push(data);
    }
    serial_read_cv.notify_one();
}

std::queue<char> &mock_get_serial_write() {
    return serial_write;
}

void mock_set_flush_callback(std::function<void()> callback) {
    flush_callback = callback;
}

int serialOpen(const char *device, int baud) {
    (void) device;
    (void) baud;
    if (open) {
        errno = EINVAL;
        perror("Serial port already open");
        return -1;
    }
    open = true;
    return 12;
}

char serialGetchar(int fd) {
    if (fd != 12 || !open) {
        errno = EINVAL;
        perror("Invalid file descriptor");
        return -1;
    }
    std::unique_lock<std::mutex> lock(serial_read_mutex);
    bool got_data = serial_read_cv.wait_for(lock, std::chrono::seconds(5), [] {
        return !serial_read.empty();
    });
    if (!got_data) {
        errno = ETIMEDOUT;
        perror("Serial read timeout");
        return -1;
    }
    char data = serial_read.front();
    serial_read.pop();
    return data;
}

void serialFlush(const int fd) {
    if (fd != 12 || !open) {
        perror("Invalid file descriptor");
        return;
    }

    if (flush_callback) {
        flush_callback();
    }
}

void serialClose(const int fd) {
    if (fd != 12 || !open) {
        errno = EINVAL;
        perror("Invalid file descriptor");
        return;
    }
    open = false;
}

void serialPutchar(const int fd, const unsigned char c) {
    if (fd != 12 || !open) {
        errno = EINVAL;
        perror("Invalid file descriptor");
        return;
    }
    serial_write.push(static_cast<int>(c));
}

void serialPuts(const int fd, const char *s) {
    if (fd != 12 || !open) {
        errno = EINVAL;
        perror("Invalid file descriptor");
        return;
    }
    while (*s) {
        serial_write.push(static_cast<int>(*s));
        s++;
    }
}

void serialPrintf(const int fd, const char *format, ...) {
    if (fd != 12 || !open) {
        errno = EINVAL;
        perror("Invalid file descriptor");
        return;
    }
    va_list args;
    va_start(args, format);
    char buffer[1024];
    vsnprintf(buffer, sizeof(buffer), format, args);
    va_end(args);
    for (char *p = buffer; *p; p++) {
        serial_write.push(static_cast<int>(*p));
    }
}

int serialDataAvail(const int fd) {
    if (fd != 12 || !open) {
        errno = EINVAL;
        perror("Invalid file descriptor");
        return -1;
    }
    std::lock_guard<std::mutex> lock(serial_read_mutex);
    return static_cast<int>(serial_read.size());
}

static bool setup_done = false;
static std::map<int, int> pin_modes;

int wiringPiSetupPinType(enum WPIPinType pinType) {
    setup_done = true;
    if (pinType != WPI_PIN_BCM && pinType != WPI_PIN_WPI && pinType != WPI_PIN_PHYS) {
        errno = EINVAL;
        perror("Bad pin type");
        return -1;
    }
    return 0;
}
void pinMode(int pin, int mode) {
    if (!setup_done) {
        errno = EINVAL;
        perror("wiringPiSetupPinType wasn't called");
        return;
    }
    if (mode != INPUT && mode != OUTPUT) {
        errno = EINVAL;
        perror("Bad mode");
        return;
    }
    pin_modes[pin] = mode;
}
void digitalWrite(int pin, int value) {
    if (!setup_done) {
        errno = EINVAL;
        perror("wiringPiSetupPinType wasn't called");
        return;
    }
    if (pin_modes.find(pin) == pin_modes.end()) {
        errno = EINVAL;
        perror("Pin not enabled");
        return;
    }
    if (pin_modes[pin] != OUTPUT) {
        errno = EINVAL;
        perror("Pin not set to output");
        return;
    }
    if (value != LOW && value != HIGH) {
        errno = EINVAL;
        perror("Bad value");
        return;
    }
}

#endif