#include "logger.hpp"
#include <iostream>
#include <format>

static time_t ref_time = time(nullptr);

void Logger::log(LogLevel level, std::string component, std::string message) {
    auto &stream = (level == LogLevel::ERROR ? std::cerr : std::cout);
    
    std::string paddedComponent = component;
    paddedComponent.resize(20, ' ');
    paddedComponent += " ";
    
    std::string color = LOG_COLORS[level];
    std::string level_str = LOG_NAMES[level];
    
    auto time_elapsed = time(nullptr) - ref_time;
    std::string time_s = std::format("{:10.3f}", static_cast<double>(time_elapsed));
    
    stream << 
        FAINT << time_s << " " << color << level_str << " " << BOLD << paddedComponent << RESET << color << message << RESET << std::endl;
}

void Logger::info(std::string component, std::string message) {
    Logger::log(LogLevel::INFO, component, message);
}

void Logger::warn(std::string component, std::string message) {
    Logger::log(LogLevel::WARNING, component, message);
}

void Logger::error(std::string component, std::string message) {
    Logger::log(LogLevel::ERROR, component, message);
}
