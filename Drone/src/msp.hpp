#pragma once

#include <cstdint>
#include <map>

enum MSPType {
    MSP_TYPE_REQ = '<',
    MSP_TYPE_RESP = '>',
    MSP_TYPE_ERR = '!'
};

/**
 * Some preprocessor magic to give us a map from MSP ID to name.
 * This lets us validate that we can actually receive incoming messages,
 * and gives us the nice logs for debugging later.
 * 
 * General approach from https://stackoverflow.com/a/29561365
 */
#define X_FUNCTIONS \
    X(MSP_INVALID, 0) /* custom, indicates message we can't handle */ \
    X(MSP_API_VERSION, 1) /* provides the MSP protocol version and the INAV API version */ \
    X(MSP_SET_RAW_RC, 200) /* sets raw RC channel values (used when receiver_type = MSP) */ \
    X(MSP_WP, 118) /* get/set a single waypoint from the mission plan */ \
    X(MSP_SET_WP, 209) /* sets a single waypoint in the mission plan */ \
    X(MSP_RAW_GPS, 106) /* provides raw gps data (fix status, coordinates, altitude, speed, course) */ \
    X(MSP2_INAV_ANALOG, 8194) /* provides detailed analog sensor readings (battery) */ \
    X(MSP2_INAV_STATUS, 8192) /* provides comprehensive flight controller status (arming) */ \
    X(MSP_ALTITUDE, 109) /* gets altitude data */ \
    X(MSP_BOXIDS, 119) /* lets us figure out what the box mode flags are */ \
    X(MSP_NAV_STATUS, 121) /* navigation (GCS NAV) status */ \
    X(MSP_WP_GETINFO, 20) /* checks mission status */

enum MSPFunction {
#define X(name, id) name = id,
    X_FUNCTIONS
#undef X
};

static inline const std::map<uint16_t, const char *> MSP_FUNCTION_NAMES = {
#define X(name, id) {id, #name},
    X_FUNCTIONS
#undef X
};
#undef X_FUNCTIONS

static inline const std::map<uint8_t, const char *> NAV_SYSTEM_MODE_STRINGS = {
    {0, "MW_GPS_MODE_NONE"},
    {1, "MW_GPS_MODE_HOLD"},
    {2, "MW_GPS_MODE_RTH"},
    {3, "MW_GPS_MODE_NAV"},
    {15, "MW_GPS_MODE_EMERG"}
};

static inline const std::map<uint8_t, const char *> NAV_SYSTEM_STATUS_STRINGS = {
    {0, "MW_NAV_STATE_NONE"},
    {1, "MW_NAV_STATE_RTH_START"},
    {2, "MW_NAV_STATE_RTH_ENROUTE"},
    {3, "MW_NAV_STATE_HOLD_INFINIT"},
    {4, "MW_NAV_STATE_HOLD_TIMED"},
    {5, "MW_NAV_STATE_WP_ENROUTE"},
    {6, "MW_NAV_STATE_PROCESS_NEXT"},
    {7, "MW_NAV_STATE_DO_JUMP"},
    {8, "MW_NAV_STATE_LAND_START"},
    {9, "MW_NAV_STATE_LAND_IN_PROGRESS"},
    {10, "MW_NAV_STATE_LANDED"},
    {11, "MW_NAV_STATE_LAND_SETTLE"},
    {12, "MW_NAV_STATE_LAND_START_DESCENT"},
    {13, "MW_NAV_STATE_HOVER_ABOVE_HOME"},
    {14, "MW_NAV_STATE_EMERGENCY_LANDING"},
    {15, "MW_NAV_STATE_RTH_CLIMB"}
};

enum WPAction {
    WAYPOINT = 1,
    HOLD_TIME = 3,
    RTH = 4,
    SET_POI = 5,
    JUMP = 6,
    SET_HEAD = 7,
    LAND = 8
};

static inline const std::map<uint8_t, const char *> NAV_WAYPOINT_ACTION_STRINGS = {
    {0, "NAV_WP_ACTION_UNKNOWN"},
    {WPAction::WAYPOINT, "NAV_WP_ACTION_WAYPOINT"},
    {WPAction::HOLD_TIME, "NAV_WP_ACTION_HOLD_TIME"},
    {WPAction::RTH, "NAV_WP_ACTION_RTH"},
    {WPAction::SET_POI, "NAV_WP_ACTION_SET_POI"},
    {WPAction::JUMP, "NAV_WP_ACTION_JUMP"},
    {WPAction::SET_HEAD, "NAV_WP_ACTION_SET_HEAD"},
    {WPAction::LAND, "NAV_WP_ACTION_LAND"}
};

static inline const std::map<uint8_t, const char *> NAV_SYSTEM_ERROR_STRINGS = {
    {0, "MW_NAV_ERROR_NONE"},
    {1, "MW_NAV_ERROR_TOOFAR"},
    {2, "MW_NAV_ERROR_SPOILED_GPS"},
    {3, "MW_NAV_ERROR_WP_CRC"},
    {4, "MW_NAV_ERROR_FINISH"},
    {5, "MW_NAV_ERROR_TIMEWAIT"},
    {6, "MW_NAV_ERROR_INVALID_JUMP"},
    {7, "MW_NAV_ERROR_INVALID_DATA"},
    {8, "MW_NAV_ERROR_WAIT_FOR_RTH_ALT"},
    {9, "MW_NAV_ERROR_GPS_FIX_LOST"},
    {10, "MW_NAV_ERROR_DISARMED"},
    {11, "MW_NAV_ERROR_LANDING"}
};

/*
* Description: Provides the MSP protocol version and the INAV API version.
*/
#pragma pack(push, 1)
struct MSPAPIVersion {
    //Request Payload: None
    //Reply Payload:
    uint8_t mspProtocolVersion; //MSP Protocol version (MSP_PROTOCOL_VERSION, typically 0) 
    uint8_t apiVersionMajor;    //INAV API Major version (API_VERSION_MAJOR)
    uint8_t apiVersionMinor;    //INAV API Minor version (API_VERSION_MINOR)
}; //Notes: Used by configurators to check compatability
#pragma pack(pop)

/*
* Description: Get/Set a single waypoint from the mission plan.
*/
#pragma pack(push, 1)
struct MSPWPRequest {
    //Request Payload: 
    uint8_t waypointIndex; //Index of the waypoint to retreieve (0 to NAX_MAX_WAYPOINTS - 1)
};
#pragma pack(pop)

#pragma pack(push, 1)
struct MSPWPReply {
    //Reply Payload:
    uint8_t waypointIndex; //Index of the returned waypoint
    uint8_t action;        //Enum navWaypointActions_e Waypoint action type
    int32_t latitude;      //Latitude coordinate
    int32_t longitude;     //Longitude coordinate
    int32_t altitude;      //Altitude coordinate (relative to home or sea level, see flag)
    int16_t param1;        //Parameter 1 (meaning depends on action)
    int16_t param2;        //Parameter 2 (meaning depends on action)
    int16_t param3;        //Parameter 3 (meaning depends on action)
    uint8_t flag;          //Bitmask: Waypoint flags (NAV_WP_FLAG_*)
}; //Notes: See navWaypoint_t and navWaypointActions_e.
#pragma pack(pop)

/*
* Description: Sets a single waypoint in the mission plan.
*/
#pragma pack(push, 1)
struct MSPSetWP {
    //Request Payload: 
    uint8_t waypointIndex; //Index of the waypoint to set (0 to NAV_MAX_WAYPOINTS - 1)
    uint8_t action;        //Enum navWaypointActions_e Waypoint action type
    int32_t latitude;      //Latitude coordinate
    int32_t longitude;     //Longitude coordinate
    int32_t altitude;      //Altitude coordinate (relative to home or sea level, see flag)
    int16_t param1;        //Parameter 1 (meaning depends on action)
    int16_t param2;        //Parameter 2 (meaning depends on action)
    int16_t param3;        //Parameter 3 (meaning depends on action)
    uint8_t flag;          //Bitmask: Waypoint flags (navWaypointFlags_e)
    //Reply Payload: None
}; //Notes: Expects 21 bytes. Calls setWaypoint(). If USE_FW_AUTOLAND is enabled, this also interacts with autoland approach settings based on waypoint index and flags.
#pragma pack(pop)

/*
* Description: Provides raw GPS data (fix status, coordinates, altitude, spped, course).
*/
#pragma pack(push, 1)
struct MSPRawGPS {
    //Request Payload: None
    //Reply Payload: 
    uint8_t fixType;      //Enum gpsFixType_e GPS fix type (gpsSol.fixType)
    uint8_t numSat;       //Number of satellites used in solution (gpsSol.numSat)
    int32_t latitude;     //Latitude (gpsSol.llh.lat)
    int32_t longitude;    //Longitude (gosSol.llh.lon)
    int16_t altitude;     //Altitude coordinate MSL (gpsSol.llh.alt) sent as centimeters
    int16_t speed;        //Ground speed (gpsSol.groundSpeed)
    int16_t groundCourse; //Ground course (gpsSol.groundCourse)
    int16_t hdop;         //Horizontal Dilution of Precision (gpsSol.hdop)
}; //Notes: Only available if USE_GPS is defined. Altitude is truncated to meters.
#pragma pack(pop)

/*
* Description: Provides detailed analog sensor readings, superseding MSP_ANALOG with higher precision and additional fields.
*/
#pragma pack(push, 1)
struct MSP2INAVAnalog {
    //Request Payload: None
    //Reply Payload: 
    uint8_t  batteryFlags;        //Bitmask: Bit0=Full on plug-in, Bit1=Use capacity thresholds, Bits2-3=batteryState_e(getBatteryState()), Bits4-7=Cell count(getBatteryCellCount())
    uint16_t vbat;                //Battery voltage (getBatteryVoltage())
    int16_t  amperage;            //Current draw (getAmperage())
    uint32_t powerDraw;           //Power draw (getPower())
    uint32_t mAhDrawn;            //Consumed capacity (getMAhFawn())
    uint32_t mWhDrawn;            //Consumed energy (getMWhFawn())
    uint32_t remainingCapacity;   //Estimated remaining capacity (getBatteryRemainingCapacity())
    uint8_t  percentageRemaining; //Estimated remaining capacity percentage (calculateBatteryPercantage())
    uint16_t rssi;                //Raw (0-1023)
}; //Notes: Requires USE_CURRENT_METER/USE_ADC for current-related fields; values fall back to zero when unavailable. Capacity fields are reported in the units configured by batteryMetersConfig()->capacity_unit (mAh or mWh).
#pragma pack(pop)

/*
* Description: Provides comprehensive flight controller status, extending MSP_STATUS_EX with full arming flags, battery profile, and mixer profile.
*/
#pragma pack(push, 1)
struct MSP2INAVStatus {
    //Request Payload: None
    //Reply Payload: 
    uint16_t  cycleTime;             //Main loop cycle time
    uint16_t  i2cErrors;             //I2C errors
    uint16_t  sensorStatus;          //Bitmask: Sensor status
    uint16_t  cpuLoad;               //Average system load percentage
    uint8_t   profileAndBattProfile; //Bits 0-3: Config profile index (getConfigProfile()), Bits 4-7: Battery profile index (getConfigBatteryProfile())
    uint32_t  armingFlags;           //Bitmask: Full 32-bit flight controller arming flags (armingFlags)
    uint64_t  activeModes;           //Bitmask words for active flight modes (packBoxModeFlags())
    uint8_t   mixerProfile;          //Current mixer profile index (getConfigMixerProfile())
}; //Notes: sensorStatus bits follow packSensorStatus() (bit 15 indicates hardware failure). profileAndBattProfile packs the current config profile in the low nibble and the battery profile in the high nibble. activeModes is emitted as a little-endian array of 32-bit words sized to CHECKBOX_ITEM_COUNT.
#pragma pack(pop)

/*
* Description: Gets the value of a specific configuration setting, identified by name or index.
*/
#pragma pack(push, 1)
struct MSP2CommonStatus {
    //Request Payload:
    char*     settingIdentifier; //Setting name (string) OR index selector (0x00 followed by uint16_index)
    //Reply Payload: 
    uint8_t   settingValue; //Raw byte value of the setting.
}; // Notes: Returns error if setting not found. Use MSP2_COMMON_SETTING_INFO to discover settings, types, and sizes.
#pragma pack(pop)

/*
* Description: Provides estimated altitude, vertical speed (variometer), and raw barometric altitude.
*/
#pragma pack(push, 1)
struct MSPAltitude {
    int32_t estimatedAltitude; 	// (cm) 	Estimated altitude above home/sea level (getEstimatedActualPosition(Z))
    int16_t variometer; 		// (cm/s) 	Estimated vertical speed (getEstimatedActualVelocity(Z))
    int32_t baroAltitude; 		// (cm) 	Latest raw altitude from barometer (baroGetLatestAltitude()). 0 if USE_BARO disabled
};
#pragma pack(pop)


/*
* Description: Retrieves the current status of the navigation system.
*/
#pragma pack(push, 1)
struct MSPNavStatus {
    uint8_t navMode;
    uint8_t navState;
    uint8_t activeWpAction;
    uint8_t activeWpNumber;
    uint8_t navError;
    uint8_t targetHeading;
};
#pragma pack(pop)

/*
* Description: Retrieves information about the waypoint mission capabilities and the status of the currently loaded mission.
*/
#pragma pack(push, 1)
struct MSPWPGetInfo {
    uint8_t wpCapabilities; 	 // 	Reserved for future waypoint capabilities flags. Currently always 0
    uint8_t maxWaypoints; 	     // 	Maximum number of waypoints supported (NAV_MAX_WAYPOINTS)
    uint8_t missionValid; 	     // 	Boolean flag indicating if the current mission in RAM is valid (isWaypointListValid())
    uint8_t waypointCount; 	     // 	Number of waypoints currently defined in the mission (getWaypointCount())
};
#pragma pack(pop)

class MSPMessage {
    public:
    MSPMessage(MSPType type, MSPFunction function, uint16_t size);
    MSPMessage(int fd);
    ~MSPMessage();

    MSPType type;
    MSPFunction function;
    uint16_t raw_function_id;

    uint8_t *payload;
    uint16_t payload_size;


    void log_payload();
    void send(int fd);
};
