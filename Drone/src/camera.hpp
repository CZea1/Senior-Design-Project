#pragma once

#include <functional>
#include <memory>
#include <libcamera/libcamera.h>

#include "image.hpp"

// These settings are specific to the Pi HQ Camera
// Changing them here will probably break things.
#define WIDTH 2560
#define HEIGHT 1440
#define Y_STRIDE WIDTH
#define U_STRIDE (WIDTH/2)
#define V_STRIDE (WIDTH/2)

#define Y_P 0
#define U_P 1
#define V_P 2

// There's supposed to be auto-exposure, but we found that the
// images were always solid black if we used it. Can tweak this
// value if they're too dark or too bright (or exposure is so
// long that they're blurry when taken on the drone)
// Seemed to be about right as is from lab testing
#define CAM_EXPOSURE_TIME 33000

class Camera {
    private:
    std::shared_ptr<libcamera::Camera> camera;
    int image_num;
    JPEGWriter writer;
    std::unique_ptr<libcamera::CameraManager> cm;
    libcamera::FrameBufferAllocator *allocator = nullptr;
    libcamera::Stream *stream = nullptr;
    std::optional<std::function<void(int)>> write_callback;
    std::vector<std::unique_ptr<libcamera::Request>> requests;
    std::string base_path;
    size_t request_ready_count = 0;
    
    void init();
    void stop();
    void write_data(const libcamera::FrameBuffer *buffer);
    void request_complete(libcamera::Request *request);
    
    public:
    Camera(std::string base_path) : base_path(base_path) {
        init();
    };
    ~Camera() {
        stop();
    }
    
    void set_callback(std::function<void(int)> write_callback);
    void take_picture();
};

int camera_init();
