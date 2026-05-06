/**
 * This is implemented following iNav's MSPv2 spec.
 * https://github.com/iNavFlight/inav/wiki/MSP-V2
 */

#include "msp.hpp"
#include "logger.hpp"

#include <cerrno>
#include <cstdint>
#include <stdexcept>
#include <cstring>
#include <ranges>
#include <format>
#include <string>

#ifdef HAS_WIRINGPI
#include <wiringPi.h>
#include <wiringSerial.h>
#else
#include "mock/wiringpi.hpp"
#endif

#define MSP_MSG_FAIL(reason) throw std::runtime_error("MSP error: " reason)

// https://github.com/iNavFlight/inav/wiki/MSP-V2#crc_dvb_s2-example
uint8_t calc_crc(uint8_t crc, unsigned char byte) {
    crc ^= byte;
    for (int i = 0; i < 8; ++i) {
        if (crc & 0x80) {
            crc = (crc << 1) ^ 0xD5;
        } else {
            crc <<= 1;
        }
    }
    return crc;
}

MSPMessage::MSPMessage(MSPType type, MSPFunction function, uint16_t size)
    : type(type), function(function), payload_size(size) {
    payload = new uint8_t[size];
}

MSPMessage::~MSPMessage() {
    delete[] payload;
}

MSPMessage::MSPMessage(int fd) {
    uint8_t crc = 0;
    // grab the whole header
    char header[8];
    for (int i = 0; i < 8; i++) {
        header[i] = serialGetchar(fd);
        if (errno != 0) MSP_MSG_FAIL("serial communication error (header) " + std::string(strerror(errno)));
    }
    // make a buffer for the data
    payload_size = static_cast<uint16_t>(static_cast<uint8_t>(header[6]) |
                                      (static_cast<uint8_t>(header[7]) << 8));
    payload = new uint8_t[payload_size];
    for (size_t i = 0; i < payload_size; i++) {
        payload[i] = serialGetchar(fd);
        if (errno != 0) MSP_MSG_FAIL("serial communication error (payload) " + std::string(strerror(errno)));
    }
    // grab the crc
    uint8_t target_crc = static_cast<uint8_t>(serialGetchar(fd));
    if (errno != 0) MSP_MSG_FAIL("serial communication error (crc) " + std::string(strerror(errno)));

    // validate header
    // magic: mspv2
    if (header[0] != '$' || header[1] != 'X') MSP_MSG_FAIL("not an MSPv2 message");

    // type
    type = static_cast<MSPType>(header[2]);
    if (type != MSP_TYPE_RESP && type != MSP_TYPE_REQ && type != MSP_TYPE_ERR) {
        MSP_MSG_FAIL("invalid MSP message type");
    }

    // flag
    if (header[3] != 0) MSP_MSG_FAIL("invalid MSP message flag");

    // function
    raw_function_id = static_cast<uint8_t>(header[4]) |
                        (static_cast<uint8_t>(header[5]) << 8);
    // make sure we have a definition for it
    if (MSP_FUNCTION_NAMES.find(raw_function_id) ==
        MSP_FUNCTION_NAMES.end()) {
        function = MSPFunction::MSP_INVALID;
    } else {
        function = static_cast<MSPFunction>(raw_function_id);
    }

    // crc
    for (size_t i = 3; i < 8; i++) {
        crc = calc_crc(crc, static_cast<unsigned char>(header[i]));
    }
    for (size_t i = 0; i < payload_size; i++) {
        crc = calc_crc(crc, payload[i]);
    }


    // make sure it matches
    if (crc != target_crc) MSP_MSG_FAIL("CRC mismatch, " + std::to_string(crc) + " != " + std::to_string(target_crc));
}

void MSPMessage::send(int fd) {
    uint8_t message[9 + payload_size];
    uint8_t crc = 0;

    message[0] = '$'; // magic
    message[1] = 'X'; // mspv2
    message[2] = static_cast<uint8_t>(type); // type (recv, send, err)
    message[3] = 0; // flag, always 0 for us
    message[4] = static_cast<uint8_t>(function & 0xFF); // function LSB
    message[5] = static_cast<uint8_t>((function >> 8) & 0xFF); // function MSB
    message[6] = static_cast<uint8_t>(payload_size & 0xFF); // payload size LSB
    message[7] = static_cast<uint8_t>((payload_size >> 8) & 0xFF);
    // payload
    for (uint16_t i = 0; i < payload_size; i++) {
        message[8 + i] = payload[i];
    }
    // crc
    for (uint16_t i = 3; i < 8 + payload_size; i++) {
        crc = calc_crc(crc, message[i]);
    }
    message[8 + payload_size] = crc;

    // std::stringstream ss;
    // ss << "sending message: ";
    // for (uint16_t i = 0; i < 9 + payload_size; i++) {
    //     ss << std::hex << std::setw(2) << std::setfill('0') << static_cast<int>(message[i]) << " ";
    // }
    // Logger::info("MSP", ss.str());

    // blast it
    for (uint16_t i = 0; i < 9 + payload_size; i++) {
        serialPutchar(fd, message[i]);
        if (errno != 0) MSP_MSG_FAIL("serial communication error " + std::string(strerror(errno)));
    }
    serialFlush(fd);
}


void MSPMessage::log_payload() {
    // what is this language
    auto hex_string = std::views::counted(payload, payload_size)
        | std::views::transform([](auto b) { return std::format("{:02X}", static_cast<unsigned char>(b)); })
        | std::views::join_with(' ')
        | std::ranges::to<std::string>();
    Logger::info("msp", "type=" + std::to_string(type) + " func=" + std::to_string(function) + " payload_size=" + std::to_string(payload_size));
    Logger::info("msp", hex_string);
}
