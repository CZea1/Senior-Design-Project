#pragma once

#include <functional>
#include <optional>
#include <string>

class Camera {
    private:
    std::optional<std::function<void(int)>> write_callback;
    std::string base_path;
    int image_num = 0;
    
    public:
    Camera(std::string base_path) : base_path(base_path) {}
    ~Camera() {}
    
    void set_callback(std::function<void(int)> write_callback);
    void take_picture();
};
