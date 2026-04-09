#pragma once
#include <thread>

enum RunMode {
    NORMAL,
    GCS_NAV
};

class FakeController {
    bool stop_flag;
    std::thread thread;
    RunMode mode;

    public:
    FakeController();
    ~FakeController();

    RunMode get_mode();

    private:
    void run();
};