#include "data.hpp"

#include <fstream>
#include <vector>
#include <gtest/gtest.h>
#include <filesystem>

#define TEST_DIR "../test_resources/"

class DataTest : public ::testing::Test {
    protected:
        void SetUp() override {
            std::filesystem::remove_all(TEST_DIR "temp");
            std::filesystem::create_directories(TEST_DIR "temp");
        }

        void TearDown() override {
            std::filesystem::remove_all(TEST_DIR "temp");
        }
};

TEST_F(DataTest, ReadGlobalConfig) {
    DataManager data_manager(TEST_DIR);
    struct DroneConfig &config = data_manager.drone_config();
    ASSERT_TRUE(config.next_flight.has_value());
    ASSERT_EQ(config.next_flight.value(), 123);
    ASSERT_EQ(config.return_battery, 50);
    ASSERT_EQ(config.samples, 4);
}

TEST_F(DataTest, ReadFlightConfig) {
    DataManager data_manager(TEST_DIR);
    struct FlightConfig &j = data_manager.flight_config(123);

    ASSERT_EQ(j.flight_id, 123);
    ASSERT_EQ(j.night, false);
    ASSERT_EQ(j.home.latitude, 0.0);
    ASSERT_EQ(j.home.longitude, 0.0);
    ASSERT_EQ(j.home.altitude, 0.0);
    ASSERT_EQ(j.waypoints.size(), 3);
    ASSERT_EQ(j.waypoints[0].latitude, 1.0);
    ASSERT_EQ(j.waypoints[0].longitude, -1.0);
    ASSERT_EQ(j.waypoints[0].altitude, 100.0);
    ASSERT_EQ(j.waypoints[1].latitude, -1.0);
    ASSERT_EQ(j.waypoints[1].longitude, 1.0);
    ASSERT_EQ(j.waypoints[1].altitude, 200.0);
    ASSERT_EQ(j.waypoints[2].latitude, 0.0);
    ASSERT_EQ(j.waypoints[2].longitude, 0.0);
    ASSERT_EQ(j.waypoints[2].altitude, 150.0);
}

// we don't actually expose these in the DataManager API, but I want to test the data structures
TEST_F(DataTest, ReadFlightLog) {
    std::ifstream sample(TEST_DIR "data/out/123/log.jsonl", std::ios::binary);
    ASSERT_TRUE(sample.is_open()) << "can't open " TEST_DIR "data/out/123/log.jsonl";
    std::string line;
    int i = 0;

    while (std::getline(sample, line, '\n')) {
        nlohmann::json json = nlohmann::json::parse(line);
        struct Log j = json.get<Log>();

        switch (i) {
            case 0:
                ASSERT_EQ(j.type, LogType::START);
                ASSERT_EQ(j.time, 0.0f);
                break;
            case 1:
                ASSERT_EQ(j.type, LogType::DRONE_STATUS);
                ASSERT_EQ(j.time, 10.0f);
                ASSERT_TRUE(j.drone_status.has_value());
                ASSERT_EQ(j.drone_status->battery, 95.0f);
                ASSERT_EQ(j.drone_status->location.latitude, 1.0);
                ASSERT_EQ(j.drone_status->location.longitude, -1.0);
                ASSERT_EQ(j.drone_status->location.altitude, 100.0);
                break;
            case 2:
                ASSERT_EQ(j.type, LogType::WAYPOINT_REACHED);
                ASSERT_EQ(j.time, 20.0f);
                ASSERT_TRUE(j.waypoint_reached.has_value());
                ASSERT_EQ(j.waypoint_reached->waypoint_i, 0);
                break;
            case 3:
                ASSERT_EQ(j.type, LogType::IMAGE_CAPTURED);
                ASSERT_EQ(j.time, 21.0f);
                ASSERT_TRUE(j.image_captured.has_value());
                ASSERT_EQ(j.image_captured->id, 123);
                break;
            case 4:
                ASSERT_EQ(j.type, LogType::PAUSE);
                ASSERT_EQ(j.time, 25.0f);
                ASSERT_TRUE(j.pause.has_value());
                ASSERT_EQ(j.pause->reason, "low battery");
                ASSERT_EQ(j.pause->waypoint_i, 1);
                break;
            case 5:
                ASSERT_EQ(j.type, LogType::STOP);
                ASSERT_EQ(j.time, 35.0f);
                break;
            case 6:
                ASSERT_EQ(j.type, LogType::START);
                ASSERT_EQ(j.time, 0.0f);
                break;
            case 7:
                ASSERT_EQ(j.type, LogType::RESUME);
                ASSERT_EQ(j.time, 0.0f);
                ASSERT_TRUE(j.resume.has_value());
                ASSERT_EQ(j.resume->waypoint_i, 1);
                break;
            case 8:
                ASSERT_EQ(j.type, LogType::DRONE_STATUS);
                ASSERT_EQ(j.time, 5.0f);
                ASSERT_TRUE(j.drone_status.has_value());
                ASSERT_EQ(j.drone_status->battery, 90.0f);
                ASSERT_EQ(j.drone_status->location.latitude, -1.0);
                ASSERT_EQ(j.drone_status->location.longitude, 1.0);
                ASSERT_EQ(j.drone_status->location.altitude, 200.0);
                break;
            case 9:
                ASSERT_EQ(j.type, LogType::WAYPOINT_REACHED);
                ASSERT_EQ(j.time, 10.0f);
                ASSERT_TRUE(j.waypoint_reached.has_value());
                ASSERT_EQ(j.waypoint_reached->waypoint_i, 1);
                break;
            case 10:
                ASSERT_EQ(j.type, LogType::IMAGE_CAPTURED);
                ASSERT_EQ(j.time, 11.0f);
                ASSERT_TRUE(j.image_captured.has_value());
                ASSERT_EQ(j.image_captured->id, 456);
                break;
            case 11:
                ASSERT_EQ(j.type, LogType::DONE);
                ASSERT_EQ(j.time, 25.0f);
                break;
            case 12:
                ASSERT_EQ(j.type, LogType::STOP);
                ASSERT_EQ(j.time, 35.0f);
                break;
            default:
                FAIL() << "Unexpected extra log entry";
        }
        i++;
    }
    ASSERT_EQ(i, 13) << "Expected 13 log entries";

}

TEST_F(DataTest, WriteFlightLog) {
    DataManager data_manager(TEST_DIR "temp");

    struct Log log1;
    log1.type = LogType::START;
    log1.time = 0.0f;
    data_manager.append_log(456, log1);
    struct Log log2;
    log2.type = LogType::STOP;
    log2.time = 1.0f;
    data_manager.append_log(456, log2);
    struct Log log3;
    log3.type = LogType::DRONE_STATUS;
    log3.time = 2.0f;
    log3.drone_status = std::make_optional(DroneStatusLog{85.0f, Location{0.0, 0.0, 100.0}});
    data_manager.append_log(456, log3);
    struct Log log4;
    log4.type = LogType::WAYPOINT_REACHED;
    log4.time = 3.0f;
    log4.waypoint_reached = std::make_optional(WaypointReachedLog{.waypoint_i = 1});
    data_manager.append_log(456, log4);
    struct Log log5;
    log5.type = LogType::IMAGE_CAPTURED;
    log5.time = 4.0f;
    log5.image_captured = std::make_optional(ImageCapturedLog{.id = 789});
    data_manager.append_log(456, log5);
    struct Log log6;
    log6.type = LogType::PAUSE;
    log6.time = 5.0f;
    log6.pause = std::make_optional(PauseLog{.reason = "test pause", .waypoint_i = 2});
    data_manager.append_log(456, log6);
    struct Log log7;
    log7.type = LogType::RESUME;
    log7.time = 6.0f;
    log7.resume = std::make_optional(ResumeLog{.waypoint_i = 2});
    data_manager.append_log(456, log7);
    struct Log log8;
    log8.type = LogType::DONE;
    log8.time = 7.0f;
    data_manager.append_log(456, log8);

    std::ifstream sample(TEST_DIR "temp/data/out/456/log.jsonl", std::ios::binary);
    ASSERT_TRUE(sample.is_open()) << "can't open " TEST_DIR "temp/data/out/456/log.jsonl";
    std::string line;
    int i = 0;
    while (std::getline(sample, line, '\n')) {
        nlohmann::json json = nlohmann::json::parse(line);
        struct Log j = json.get<Log>();

        switch (i) {
            case 0:
                ASSERT_EQ(j.type, LogType::START);
                ASSERT_EQ(j.time, 0.0f);
                break;
            case 1:
                ASSERT_EQ(j.type, LogType::STOP);
                ASSERT_EQ(j.time, 1.0f);
                break;
            case 2:
                ASSERT_EQ(j.type, LogType::DRONE_STATUS);
                ASSERT_EQ(j.time, 2.0f);
                ASSERT_TRUE(j.drone_status.has_value());
                ASSERT_EQ(j.drone_status->battery, 85.0f);
                ASSERT_EQ(j.drone_status->location.latitude, 0.0);
                ASSERT_EQ(j.drone_status->location.longitude, 0.0);
                ASSERT_EQ(j.drone_status->location.altitude, 100.0);
                break;
            case 3:
                ASSERT_EQ(j.type, LogType::WAYPOINT_REACHED);
                ASSERT_EQ(j.time, 3.0f);
                ASSERT_TRUE(j.waypoint_reached.has_value());
                ASSERT_EQ(j.waypoint_reached->waypoint_i, 1);
                break;
            case 4:
                ASSERT_EQ(j.type, LogType::IMAGE_CAPTURED);
                ASSERT_EQ(j.time, 4.0f);
                ASSERT_TRUE(j.image_captured.has_value());
                ASSERT_EQ(j.image_captured->id, 789);
                break;
            case 5:
                ASSERT_EQ(j.type, LogType::PAUSE);
                ASSERT_EQ(j.time, 5.0f);
                ASSERT_TRUE(j.pause.has_value());
                ASSERT_EQ(j.pause->reason, "test pause");
                ASSERT_EQ(j.pause->waypoint_i, 2);
                break;
            case 6:
                ASSERT_EQ(j.type, LogType::RESUME);
                ASSERT_EQ(j.time, 6.0f);
                ASSERT_TRUE(j.resume.has_value());
                ASSERT_EQ(j.resume->waypoint_i, 2);
                break;
            case 7:
                ASSERT_EQ(j.type, LogType::DONE);
                ASSERT_EQ(j.time, 7.0f);
                break;
            default:
                FAIL() << "Unexpected extra log entry";
        }
        i++;
    }
    ASSERT_EQ(i, 8) << "Expected 8 log entries";
}

TEST_F(DataTest, ReadPausedFlightStatus) {
    DataManager data_manager(TEST_DIR);

    struct PausedFlightStatus status = data_manager.flight_status(123);
    ASSERT_TRUE(status.done);
    ASSERT_EQ(status.next_waypoint, -1);
}