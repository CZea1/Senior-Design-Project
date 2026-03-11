/**
 * This is a mock interface over the WiringPi serial functions:
 *  https://github.com/WiringPi/WiringPi/blob/master/wiringPi/wiringSerial.h
 * 
 * The WiringPi library doesn't work outside of a Pi (naturally), so this gets
 *  used on any platform besides the Pi. It's used in tests to simulate data 
 *  transmitted over serial. Real WiringPi gets used on the Pi.
 */
#pragma once

#include <queue>
#include <cstdio>
#include <cerrno>
#include <cstdarg>
#include <functional>

#define LOW 0
#define HIGH 1
#define INPUT 0
#define OUTPUT 1

enum WPIPinType {
    WPI_PIN_BCM = 1,
    WPI_PIN_WPI,
    WPI_PIN_PHYS
};

void mock_push_serial_data(char data);
void mock_set_flush_callback(std::function<void()> callback);
std::queue<char> &mock_get_serial_write();

int serialOpen(const char *device, int baud);
char serialGetchar(int fd);
void serialFlush(const int fd);
void serialClose(const int fd);
void serialPutchar(const int fd, const unsigned char c);
void serialPuts(const int fd, const char *s);
void serialPrintf(const int fd, const char *format, ...);
int serialDataAvail(const int fd);

int wiringPiSetupPinType(enum WPIPinType pinType);
void pinMode(int pin, int mode);
void digitalWrite(int pin, int value);
