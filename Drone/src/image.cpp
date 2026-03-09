#include "image.hpp"

// see TurboJPEG docs
// https://rawcdn.githack.com/libjpeg-turbo/libjpeg-turbo/main/doc/turbojpeg/group___turbo_j_p_e_g.html

#include <stdexcept>
#include <fstream>
#include <iostream>
#include <turbojpeg.h>

JPEGWriter::JPEGWriter() {
    compressor = tjInitCompress();
    out = nullptr;
}

JPEGWriter::~JPEGWriter() {
    tjDestroy(compressor);
    tjFree(out);
}

void JPEGWriter::write(
        int width, 
        int height, 
        char *y, 
        int y_stride,
        char *u, 
        int u_stride,
        char *v, 
        int v_stride,
        std::string path) {
    char *planes[] = {y, u, v};
    int strides[] = {y_stride, u_stride, v_stride};
    unsigned long size = 0;

    if (tjCompressFromYUVPlanes(
        compressor,
        (const unsigned char **) planes,
        width,
        strides,
        height,
        JPEG_INPUT_SUBSAMPLING,
        &out,
        &size,
        JPEG_QUALITY,
        0
    ) != 0) {
        throw std::runtime_error("libjpeg error: " + std::string(tjGetErrorStr2(compressor)));
    }

    std::ofstream out_file(path, std::ios::out | std::ios::binary);
    if (!out_file) {
        throw std::runtime_error("couldn't open " + path + " for writing");
    }
    out_file.write((const char *) out, size);
    out_file.close();
}