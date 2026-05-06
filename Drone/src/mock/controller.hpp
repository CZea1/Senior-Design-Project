#pragma once
#include <thread>

// These use the INAV names (ie, CH5, CH6)
// You should bind these in the simulator such that if CHANNEL_ON
// is sent to that channel, INAV is armed/in NAV WP mode, and not
// if CHANNEL_OFF is sent (Modes tab)
// For example: If CHANNEL_ARM is 5, under the ARM mode, add a range:
//   CH5 between MIN=1700 and MAX=2000
// You probably don't need to change these. Just configure INAV to match
//  when running under SITL.
// You won't be able to do this unless Receiver -> Receiver Type = MSP.

// NAV_MODE is NAV WP right now, but ideally after more testing NAV WP
// would be replaced with GCS NAV for better control (ie, if an error
// happens or battery is low, the Pi can send the drone back home on
// its own).
#define CHANNEL_THROTTLE 3  // AETR mapping
#define CHANNEL_ARM 5       // ARM
#define CHANNEL_NAV_MODE 6  // NAV WP
#define CHANNEL_LAUNCH 7    // NAV LAUNCH

// Number of channels to send
// INAV channel names are 1-indexed, so this should be equal to
// whatever your largest channel above is
#define CHANNEL_ARRAY_SIZE 18

#define CHANNEL_VAL_DEFAULT 1500        // All other channels get this value
#define CHANNEL_THROTTLE_VAL_ON 1850    // Throttle value when nav or launch is turned on
#define CHANNEL_THROTTLE_VAL_OFF 1000   // Throttle value when disarmed or neither nav/launch is on
#define CHANNEL_VAL_ON 1850             // Mode channel on value
#define CHANNEL_VAL_OFF 1100            // Mode channel off value

class FakeController {
    bool stop_flag;
    std::thread thread;
    bool armed;
    bool launch;
    bool nav;
    bool throttle;

    public:
    FakeController();
    ~FakeController();
    
    void send(int fd);

    private:
    void run();
};
