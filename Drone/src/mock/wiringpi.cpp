#ifndef HAS_WIRINGPI

#include "wiringpi.hpp"

#include <queue>
#include <cstdio>
#include <cerrno>
#include <cstdarg>

static std::queue<char> serial_read;
static std::queue<char> serial_write;
static bool open = false;

void mock_push_serial_data(char data) {
    serial_read.push(data);
}

std::queue<char> &mock_get_serial_write() {
    return serial_write;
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
    if (serial_read.empty()) {
        errno = EINVAL;
        perror("No data to read");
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
    return static_cast<int>(serial_read.size());
}

int wiringPiSetupPinType(enum WPIPinType pinType) {
    return 0;
}
void pinMode(int pin, int mode) {
    (void) pin;
    (void) mode;
}
void digitalWrite(int pin, int value) {
    (void) pin;
    (void) value;
}

#endif