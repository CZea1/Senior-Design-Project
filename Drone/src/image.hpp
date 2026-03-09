#pragma once

#include <string>
#include <cstdint>
#include <cstdio>
#include <turbojpeg.h>

#define JPEG_QUALITY 95
#define JPEG_INPUT_SUBSAMPLING TJSAMP_420

class JPEGWriter {
    private:
    uint64_t jpeg_size;
    uint8_t *out;
    tjhandle compressor;

    public:
    JPEGWriter();
    ~JPEGWriter();

    void write(
        int width, 
        int height, 
        char *y, 
        int y_stride,
        char *u, 
        int u_stride,
        char *v, 
        int v_stride,
        std::string path);
};