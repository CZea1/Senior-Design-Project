#include "data.hpp"

#include <filesystem>
#include <fstream>
#include <cerrno>

#define FLIGHT_CONFIG_PATH "data/in/flights"
#define GLOBAL_CONFIG_PATH "data/in/config.json"
#define FLIGHT_PATH "data/out"
#define FLIGHT_LOG_NAME "log.jsonl"
#define FLIGHT_IMAGE_DIR "images"

#define GET_OPTIONAL(field, var, type) \
    if (j.contains(#field) && !j.at(#field).is_null()) \
        var.field = j.at(#field).get<type>();

void to_json(nlohmann::ordered_json &j, const LogType &log_type) {
    auto it = LOG_TYPE_NAMES.find(static_cast<int>(log_type));
    if (it != LOG_TYPE_NAMES.end()) {
        j = it->second;
    } else {
        throw std::invalid_argument("no mapping for LogType: " + std::to_string(static_cast<int>(log_type)));
    }
}

void from_json(const nlohmann::json &j, LogType &log_type) {
    std::string s = j.get<std::string>();
    for (const auto &pair : LOG_TYPE_NAMES) {
        if (s == pair.second) {
            log_type = static_cast<LogType>(pair.first);
            return;
        }
    }
    throw std::invalid_argument("no mapping for LogType: " + s);
}

void to_json(nlohmann::ordered_json &j, const DroneConfig &conf) {
    j = nlohmann::ordered_json{
        {"return_battery", conf.return_battery},
        {"samples", conf.samples}
    };
    if (conf.next_flight.has_value())
        j["next_flight"] = conf.next_flight.value();
}
void from_json(const nlohmann::json &j, DroneConfig &conf) {
    GET_OPTIONAL(next_flight, conf, long);
    j.at("return_battery").get_to(conf.return_battery);
    j.at("samples").get_to(conf.samples);
}

void to_json(nlohmann::ordered_json &j, const PausedFlightStatus &status) {
    j = nlohmann::ordered_json{
        {"done", status.done},
        {"next_waypoint", status.next_waypoint}
    };
}
void from_json(const nlohmann::json &j, PausedFlightStatus &status) {
    j.at("done").get_to(status.done);
    j.at("next_waypoint").get_to(status.next_waypoint);
}

void to_json(nlohmann::ordered_json &j, const Location &loc) {
    j = nlohmann::ordered_json{{"latitude", loc.latitude}, {"longitude", loc.longitude}, {"altitude", loc.altitude}};
}
void from_json(const nlohmann::json &j, Location &loc) {
    j.at("latitude").get_to(loc.latitude);
    j.at("longitude").get_to(loc.longitude);
    j.at("altitude").get_to(loc.altitude);
}

void to_json(nlohmann::ordered_json &j, const DroneStatusLog &log) {
    j = nlohmann::ordered_json{{"battery", log.battery}, {"location", log.location}};
}
void from_json(const nlohmann::json &j, DroneStatusLog &log) {
    j.at("battery").get_to(log.battery);
    j.at("location").get_to(log.location);
}

void to_json(nlohmann::ordered_json &j, const WaypointReachedLog &log) {
    j = nlohmann::ordered_json{{"waypoint_i", log.waypoint_i}};
}
void from_json(const nlohmann::json &j, WaypointReachedLog &log) {
    j.at("waypoint_i").get_to(log.waypoint_i);
}

void to_json(nlohmann::ordered_json &j, const ImageCapturedLog &log) {
    j = nlohmann::ordered_json{{"id", log.id}};
}
void from_json(const nlohmann::json &j, ImageCapturedLog &log) {
    j.at("id").get_to(log.id);
}

void to_json(nlohmann::ordered_json &j, const PauseLog &log) {
    j = nlohmann::ordered_json{{"reason", log.reason}, {"waypoint_i", log.waypoint_i}};
}
void from_json(const nlohmann::json &j, PauseLog &log) {
    j.at("reason").get_to(log.reason);
    j.at("waypoint_i").get_to(log.waypoint_i);
}

void to_json(nlohmann::ordered_json &j, const ResumeLog &log) {
    j = nlohmann::ordered_json{{"waypoint_i", log.waypoint_i}};
}
void from_json(const nlohmann::json &j, ResumeLog &log) {
    j.at("waypoint_i").get_to(log.waypoint_i);
}

void to_json(nlohmann::ordered_json &j, const Log &log) {
    j = nlohmann::ordered_json{
        {"type", log.type},
        {"time", log.time}
    };
    if (log.drone_status) j["drone_status"] = log.drone_status.value();
    if (log.waypoint_reached) j["waypoint_reached"] = log.waypoint_reached.value();
    if (log.image_captured) j["image_captured"] = log.image_captured.value();
    if (log.pause) j["pause"] = log.pause.value();
    if (log.resume) j["resume"] = log.resume.value();
}
void from_json(const nlohmann::json &j, Log &log) {
    j.at("type").get_to(log.type);
    j.at("time").get_to(log.time);
    GET_OPTIONAL(drone_status, log, DroneStatusLog);
    GET_OPTIONAL(waypoint_reached, log, WaypointReachedLog);
    GET_OPTIONAL(image_captured, log, ImageCapturedLog);
    GET_OPTIONAL(pause, log, PauseLog);
    GET_OPTIONAL(resume, log, ResumeLog);
}

void to_json(nlohmann::ordered_json &j, const FlightConfig &conf) {
    j = nlohmann::ordered_json{
        {"flight_id", conf.flight_id},
        {"waypoints", conf.waypoints},
        {"home", conf.home},
        {"night", conf.night}
    };
}
void from_json(const nlohmann::json &j, FlightConfig &conf) {
    j.at("flight_id").get_to(conf.flight_id);
    j.at("waypoints").get_to(conf.waypoints);
    j.at("home").get_to(conf.home);
    j.at("night").get_to(conf.night);
}

DataManager::DataManager(const std::string &path) {
    this->path = path;
}

DataManager::~DataManager() {}

DroneConfig &DataManager::drone_config() {
    if (!drone_config_loaded) {
        std::filesystem::path config_path = std::filesystem::path(path) / GLOBAL_CONFIG_PATH;
        std::ifstream file(config_path);
        if (!file.is_open())
            throw std::runtime_error("couldn't open " + config_path.string());
        nlohmann::ordered_json j;
        file >> j;
        drone_config_o = j.get<DroneConfig>();
        drone_config_loaded = true;
    }
    return drone_config_o;
}

FlightConfig &DataManager::flight_config(const long &flight_id) {
    if (flight_configs.find(flight_id) == flight_configs.end()) {
        std::filesystem::path flight_path = std::filesystem::path(path) / FLIGHT_CONFIG_PATH / (std::to_string(flight_id) + ".json");
        std::ifstream file(flight_path);
        if (!file.is_open())
            throw std::runtime_error("couldn't open " + flight_path.string());
        nlohmann::ordered_json j;
        file >> j;
        flight_configs[flight_id] = j.get<FlightConfig>();
    }
    return flight_configs[flight_id];
}

struct PausedFlightStatus DataManager::flight_status(const long &flight_id) {
    // Iterates through all of the logs in the file.
    // If we find a PAUSE log, that means the flight paused and we should store off
    // the waypoint index so we can pick up there.
    // If we find a DONE, then the flight completed, no need to continue.
    // Whatever the last PAUSE/DONE log says is what we return.
    if (paused_flight_statuses.find(flight_id) == paused_flight_statuses.end()) {
        std::filesystem::path log_path = std::filesystem::path(path) / FLIGHT_PATH / std::to_string(flight_id) / FLIGHT_LOG_NAME;
        std::ifstream file(log_path);
        if (!file.is_open()) {
            // This sets errno for some reason
            errno = 0;
            paused_flight_statuses[flight_id] = {false, 0};
            return paused_flight_statuses[flight_id];
        }
        std::string line;
        paused_flight_statuses[flight_id] = {false, -1};
        while (std::getline(file, line, '\n')) {
            nlohmann::ordered_json j = nlohmann::ordered_json::parse(line);
            Log log = j.get<Log>();
            if (log.type == LogType::DONE) {
                paused_flight_statuses[flight_id].done = true;
                paused_flight_statuses[flight_id].next_waypoint = -1;
                break;
            }
            else if (log.type == LogType::PAUSE) {
                paused_flight_statuses[flight_id].next_waypoint = log.pause->waypoint_i;
            }
        }
    }
    return paused_flight_statuses[flight_id];
}

void DataManager::append_log(const long &flight_id, const Log &log) {
    std::filesystem::path log_path = std::filesystem::path(path) / FLIGHT_PATH / std::to_string(flight_id) / FLIGHT_LOG_NAME;
    if (!std::filesystem::exists(log_path.parent_path())) {
        std::filesystem::create_directories(log_path.parent_path());
    }
    std::ofstream file(log_path, std::ios::app);
    if (!file.is_open())
        throw std::runtime_error("couldn't open " + log_path.string());
    nlohmann::ordered_json j = log;
    file << j.dump() << "\n";
}
