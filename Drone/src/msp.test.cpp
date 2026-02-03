#include "msp.hpp"
#include <gtest/gtest.h>

#ifndef HAS_WIRINGPI
#include "mock/wiringpi.hpp"

TEST(MSPMessageTest, SendMessage) {
    int fd = serialOpen("/dev/ttyS0", 115200);
    ASSERT_NE(fd, -1) << "Failed to open mock serial port";

    MSPMessage msg(MSPType::MSP_TYPE_REQ, MSPFunction::MSP_API_VERSION, 3);
    msg.payload[0] = 0x01;
    msg.payload[1] = 0x02;
    msg.payload[2] = 0x03;

    EXPECT_NO_THROW(msg.send(fd)) << "Failed to send MSP message";

    auto &written_data = mock_get_serial_write();
    EXPECT_FALSE(written_data.empty()) << "No data written to serial port";

    // Test magic
    EXPECT_EQ(written_data.front(), '$');
    written_data.pop();
    EXPECT_EQ(written_data.front(), 'X');
    written_data.pop();

    // Test type
    EXPECT_EQ(written_data.front(), static_cast<char>(MSPType::MSP_TYPE_REQ));
    written_data.pop();

    // Test flag
    EXPECT_EQ(written_data.front(), 0x00);
    written_data.pop();

    // Test function
    uint16_t func = 0;
    func |= static_cast<uint8_t>(written_data.front());
    written_data.pop();
    func |= static_cast<uint8_t>(written_data.front()) << 8;
    written_data.pop();
    EXPECT_EQ(func, static_cast<uint16_t>(MSPFunction::MSP_API_VERSION));

    // Test payload size
    uint16_t size = 0;
    size |= static_cast<uint8_t>(written_data.front());
    written_data.pop();
    size |= static_cast<uint8_t>(written_data.front()) << 8;
    written_data.pop();
    EXPECT_EQ(size, 3);

    // Test payload
    EXPECT_EQ(written_data.front(), 0x01);
    written_data.pop();
    EXPECT_EQ(written_data.front(), 0x02);
    written_data.pop();
    EXPECT_EQ(written_data.front(), 0x03);
    written_data.pop();

    // Test CRC
    EXPECT_EQ(static_cast<uint8_t>(written_data.front()), 0xA4);
    written_data.pop();

    serialClose(fd);
}

TEST(MSPMessageTest, RecvMessage) {
    int fd = serialOpen("/dev/ttyS0", 115200);
    ASSERT_NE(fd, -1) << "Failed to open mock serial port";
    

    // receive the same message as above
    uint8_t message[9 + 3] = {
        '$', 'X', static_cast<char>(MSPType::MSP_TYPE_RESP), 0x00,
        0x01, 0x00, 0x03, 0x00,
        0x01, 0x02, 0x03,
        0xA4
    };

    for (char c : message) {
        mock_push_serial_data(c);
    }

    MSPMessage *msg = nullptr;
    EXPECT_NO_THROW({
        msg = new MSPMessage(fd);
    }) << "Failed to receive MSP message";

    EXPECT_EQ(msg->type, MSPType::MSP_TYPE_RESP);
    EXPECT_EQ(msg->function, MSPFunction::MSP_API_VERSION);
    EXPECT_EQ(msg->payload_size, 3);
    EXPECT_EQ(msg->payload[0], 0x01);
    EXPECT_EQ(msg->payload[1], 0x02);
    EXPECT_EQ(msg->payload[2], 0x03);

    serialClose(fd);
    delete msg;
}

TEST(MSPMessageTest, RecvMessageCorruptData) {
    int fd = serialOpen("/dev/ttyS0", 115200);
    ASSERT_NE(fd, -1) << "Failed to open mock serial port";
    
    uint8_t message[9 + 3] = {
        '$', 'X', static_cast<char>(MSPType::MSP_TYPE_RESP), 0x00,
        0x01, 0x00, 0x03, 0x00,
        0x01, 0x02, 0x04,
        0xA4
    };

    for (char c : message) {
        mock_push_serial_data(c);
    }

    EXPECT_THROW({
        new MSPMessage(fd);
    }, std::runtime_error) << "expected an exception due to corrupt data";

    serialClose(fd);
}

TEST(MSPMessageTest, RecvMessageBadCRC) {
    int fd = serialOpen("/dev/ttyS0", 115200);
    ASSERT_NE(fd, -1) << "Failed to open mock serial port";
    
    uint8_t message[9 + 3] = {
        '$', 'X', static_cast<char>(MSPType::MSP_TYPE_RESP), 0x00,
        0x01, 0x00, 0x03, 0x00,
        0x01, 0x02, 0x03,
        0xA5
    };

    for (char c : message) {
        mock_push_serial_data(c);
    }

    EXPECT_THROW({
        new MSPMessage(fd);
    }, std::runtime_error) << "expected an exception due to bad CRC";

    serialClose(fd);
}

TEST(MSPMessageTest, RecvMessageBadMagic) {
    int fd = serialOpen("/dev/ttyS0", 115200);
    ASSERT_NE(fd, -1) << "Failed to open mock serial port";
    
    uint8_t message[9 + 3] = {
        '$', 'M', static_cast<char>(MSPType::MSP_TYPE_RESP), 0x00,
        0x01, 0x00, 0x03, 0x00,
        0x01, 0x02, 0x03,
        0xA4
    };

    for (char c : message) {
        mock_push_serial_data(c);
    }

    EXPECT_THROW({
        new MSPMessage(fd);
    }, std::runtime_error) << "expected an exception due to bad magic";

    serialClose(fd);
}

TEST(MSPMessageTest, RecvMessageUnsupportedFunction) {
    int fd = serialOpen("/dev/ttyS0", 115200);
    ASSERT_NE(fd, -1) << "Failed to open mock serial port";
    
    uint8_t message[9 + 3] = {
        '$', 'X', static_cast<char>(MSPType::MSP_TYPE_RESP), 0x00,
        0xFF, 0xFF, 0x03, 0x00,
        0x01, 0x02, 0x03,
        0xCA
    };

    for (char c : message) {
        mock_push_serial_data(c);
    }

    MSPMessage *msg = new MSPMessage(fd);

    EXPECT_EQ(msg->function, MSPFunction::MSP_INVALID)
        << "Expected unsupported function to be marked as MSP_INVALID";

    EXPECT_EQ(msg->raw_function_id, 0xFFFF)
        << "Expected raw_function_id to match sent value";

    delete msg;
    serialClose(fd);
}
#else
TEST(MSPMessageTest, FailHasWiringPi) {
    FAIL() << "Can't run tests since the real WiringPi library is linked.";
}
#endif