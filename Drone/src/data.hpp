#pragma once

/**
 * For more details on the schema used here:
 * Docs/drone_communication.md
 * 
 * The same schema is implemented in the frontend in
 *  Frontend/AgDrone/src/functions/data.ts. 
 * If you change anything here, update the docs and the frontend version.
 */

#include <map>
#include <string>
#include <vector>
#include <optional>
#include <nlohmann/json.hpp>


/**
 * Represent the types of logs that the drone can store. This tells you
 *  which log data field is set. For example, a LogType of WAYPOINT_REACHED
 *  means that the waypoint_reached field is set.
 * Some log types with no extra data won't have a field, see individual docs.
 * 
 * Weird macro magic courtesy of https://stackoverflow.com/a/29561365
 */
#define X_FUNCTIONS \
    X(START, 0) \
    X(DRONE_STATUS, 1) \
    X(WAYPOINT_REACHED, 2) \
    X(IMAGE_CAPTURED, 3) \
    X(PAUSE, 4) \
    X(RESUME, 5) \
    X(DONE, 6) \
    X(STOP, 7)

enum LogType {
#define X(name, id) name = id,
    X_FUNCTIONS
#undef X
};

static inline const std::map<int, const char *> LOG_TYPE_NAMES = {
#define X(name, id) {id, #name},
    X_FUNCTIONS
#undef X
};
#undef X_FUNCTIONS

/**
 * The nlohmann/json library looks for these two functions on any of our custom
 * data types to see how to serialize/deserialize. They're all pretty similar,
 * just look for the fields in the JSON and put them into the struct/other way
 * around
 */
void to_json(nlohmann::json &j, const LogType &log_type);
void from_json(const nlohmann::json &j, LogType &log_type);

/**
 * Represents a specific point in space (a coordinate and altitude).
 * @param latitude Latitude in decimal degrees
 * @param longitude Longitude in decimal degrees
 * @param altitude Altitude in meters
 */
struct Location {
    double latitude;
    double longitude;
    double altitude;
};
void to_json(nlohmann::json &j, const Location &loc);
void from_json(const nlohmann::json &j, Location &loc);

/**
 * Misc drone status data from the drone's FC. 
 * @param battery Battery percent, 0-100
 * @param location Current drone GPS location
 */
struct DroneStatusLog {
    float battery;
    Location location;
};
void to_json(nlohmann::json &j, const DroneStatusLog &log);
void from_json(const nlohmann::json &j, DroneStatusLog &log);

/**
 * Indicates the drone has reached one of the configured waypoints.
 * @param waypoint_i The index of the waypoint that we got to
 */
struct WaypointReachedLog {
    int waypoint_i;
};
void to_json(nlohmann::json &j, const WaypointReachedLog &log);
void from_json(const nlohmann::json &j, WaypointReachedLog &log);

/**
 * Indicates the drone has taken a picture (associated with the previous `WAYPOINT_REACHED` log's location).
 * @param id The ID of the image captured, matches the filename on the SD card
 */
struct ImageCapturedLog {
    long id;
};
void to_json(nlohmann::json &j, const ImageCapturedLog &log);
void from_json(const nlohmann::json &j, ImageCapturedLog &log);

/**
 * Indicates the drone is stopping collection partway through data collection, used if it's running out of battery or cancelled.
 * @param reason A user-friendly string saying why we paused
 * @param waypoint_i The index of the waypoint we paused while navigating to (it will be next on resume)
 */
struct PauseLog {
    std::string reason;
    int waypoint_i;
};
void to_json(nlohmann::json &j, const PauseLog &log);
void from_json(const nlohmann::json &j, PauseLog &log);

/**
 * Indicates the drone is resuming from where it left off at the last `PAUSE`.
 * @param waypoint_i The index of the waypoint we are now navigating to
 */
struct ResumeLog {
    int waypoint_i;
};
void to_json(nlohmann::json &j, const ResumeLog &log);
void from_json(const nlohmann::json &j, ResumeLog &log);

/**
 * An individual data line in the drone's flight log.
 * @param type Indicates the type of log, which tells you which data field will be set
 * @param time Time (in seconds since last START message) when this was logged
 * @param drone_status Set if type is DRONE_STATUS
 * @param waypoint_reached Set if type is WAYPOINT_REACHED
 * @param image_captured Set if type is IMAGE_CAPTURED
 * @param pause Set if type is PAUSE
 * @param resume Set if type is RESUME
 */
struct Log {
    LogType type;
    float time;
    std::optional<DroneStatusLog> drone_status = std::nullopt;
    std::optional<WaypointReachedLog> waypoint_reached = std::nullopt;
    std::optional<ImageCapturedLog> image_captured = std::nullopt;
    std::optional<PauseLog> pause = std::nullopt;
    std::optional<ResumeLog> resume = std::nullopt;
};
void to_json(nlohmann::json &j, const Log &log);
void from_json(const nlohmann::json &j, Log &log);

/**
 * Individual configuration for a flight.
 * @param flight_id Unique identifier for this flight
 * @param waypoints The list of waypoints where the drone should take pictures at
 * @param home Where the drone should go when out of battery or done collecting data before it lands
 * @param night If `true`, enables night mode (toggles IR-cut on the camera)
 */
struct FlightConfig {
    long flight_id;
    std::vector<Location> waypoints;
    Location home;
    bool night;
};
void to_json(nlohmann::json &j, const FlightConfig &conf);
void from_json(const nlohmann::json &j, FlightConfig &conf);

/**
 * Global settings for the drone that apply to any flight.
 * @param next_flight The flight ID of the flight the drone should take next. If unset, the drone shouldn't do anything
 * @param return_battery The battery percentage (0-100) at which point the drone should stop navigating and return back home
 * @param samples The number of images that should be taken at each waypoint
 */
struct DroneConfig {
    std::optional<long> next_flight;
    int return_battery;
    int samples;
};
void to_json(nlohmann::json &j, const DroneConfig &conf);
void from_json(const nlohmann::json &j, DroneConfig &conf);

struct PausedFlightStatus {
    bool done;
    int next_waypoint;
};
void to_json(nlohmann::json &j, const PausedFlightStatus &status);
void from_json(const nlohmann::json &j, PausedFlightStatus &status);

/**
 * Manages reading/writing data to/from the frontend.
 */
class DataManager {
    private:
        std::string path;
        bool drone_config_loaded = false;
        DroneConfig drone_config_o;
        std::map<long, FlightConfig> flight_configs;
        std::map<long, PausedFlightStatus> paused_flight_statuses;

    public:
        /**
         * Construct a new DataManager.
         * @param path Path to the SD card.
         */
        DataManager(const std::string &path);
        ~DataManager();

        /**
         * Gets the global drone configuration, caches results.
         */
        DroneConfig &drone_config();
        /**
         * Gets the flight config for a single flight, caches results.
         */
        FlightConfig &flight_config(const long &flight_id);

        /**
         * Gets the status of a flight that was paused -- notes if it was finished,
         * and if not, where to pick up from.
         */
        struct PausedFlightStatus flight_status(const long &flight_id);
        
        /**
         * Adds a log to a flight's log file.
         */
        void append_log(const long &flight_id, const Log &log);

        // TODO: images, once we have the camera stuff implemented
};
