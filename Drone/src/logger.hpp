#pragma once

#include <string>

enum LogLevel {
    INFO,
    WARNING,
    ERROR
};

const std::string LOG_COLORS[] = {
    "\033[37m",
    "\033[33m",
    "\033[31m"
};

const std::string LOG_NAMES[] = {
    "INFO ",
    "WARN ",
    "ERR  "
};


#define BOLD "\033[1m"
#define RESET "\033[0m"
#define FAINT "\033[0m"

class Logger {
    public:
    static void log(LogLevel level, std::string component, std::string message);
    static void info(std::string component, std::string message);
    static void warn(std::string component, std::string message);
    static void error(std::string component, std::string message);
};
