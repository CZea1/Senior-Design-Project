#ifndef _MSP_HPP
#define _MSP_HPP

// #include <>

class Camera {
    public:
    Camera();
    ~Camera();

    void initialize();
    void captureImage();
    void setResolution(int width, int height); 
};

#endif