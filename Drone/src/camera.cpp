#ifdef HAS_LIBCAMERA
#include "camera.hpp"
#include "logger.hpp"

#include <cstring>
#include <stdexcept>
#include <sys/stat.h>
#include <fcntl.h>
#include <format>
#include <sys/mman.h>

#include <libcamera/libcamera.h>

// Write image data to disk
void Camera::write_data(const libcamera::FrameBuffer *buffer) 
{
    // Obtain pixel data from memory, color space is YUV 4:2:0
    int pfd;
    int plane_num = 0;
    struct stat sb;
    std::string path;
    JPEGWriter writer;
    char *planes[3];
    unsigned int plane_lengths[3];

    // Get dmabuf file descriptors to map the plane memory and access its contents
    // Plane 0 is Y, 1 is U, and 2 is V
    for (const libcamera::FrameBuffer::Plane &plane : buffer->planes())
    {
        // Retreive the static plane descriptors
        pfd = plane.fd.get();
        if (pfd == -1) {
            throw std::runtime_error("failed to retreive plane file descriptor");
        }

        // To obtain the file size
        if (fstat(pfd, &sb) == -1)
            throw std::runtime_error("fstat failed: " + std::string(strerror(errno)));

        planes[plane_num] = (char *) mmap(nullptr, plane.length, PROT_READ, MAP_SHARED, pfd, plane.offset);
        if (planes[plane_num] == MAP_FAILED)
            throw std::runtime_error("mmap failed: " + std::string(strerror(errno)));
        plane_lengths[plane_num] = plane.length;
        plane_num++;
    }
    int my_id = image_num++;
    path = std::format("{}/{}.jpg", base_path, my_id);
    writer.write(WIDTH, HEIGHT, planes[Y_P], Y_STRIDE, planes[U_P], U_STRIDE, planes[V_P], V_STRIDE, path);
    for (int i = 0; i < 3; i++) {
        munmap(planes[i], plane_lengths[i]);
    }
    Logger::info("camera", "wrote image to " + path);
    if (write_callback.has_value()) write_callback.value()(my_id);
    Logger::info("camera", "completed callback for ID " + std::to_string(my_id));
}

// Event handling and callbacks
void Camera::request_complete(libcamera::Request *request)
{
    // Avoid processing invalid data, for the enum there is 
    if (request->status() == libcamera::Request::RequestCancelled) return;

    // If request is good, create a map of frame buffer instances associated with the stream 
    // Iterating through the map inspects each completed buffer in the request and access metadata
    const std::map<const libcamera::Stream *, libcamera::FrameBuffer *> &buffers = request->buffers();

    // Get the metadata from each buffer which has capture status, timestamp, and bytes 
    for (auto bufferPair : buffers) {
        libcamera::FrameBuffer *buffer = bufferPair.second;
        const libcamera::FrameMetadata &metadata = buffer->metadata();
        write_data(buffer);

        unsigned int bytesused = 0;
        for (const libcamera::FrameMetadata::Plane &plane : metadata.planes())
        {
            bytesused += plane.bytesused;
        }
        
        Logger::info("camera", "seq: " + std::to_string(metadata.sequence) + " bytesread: " + std::to_string(bytesused));
    }

    // Can now reuse and requeue again  
    request->reuse(libcamera::Request::ReuseBuffers);
    request_ready_count++;
    if (request_ready_count == requests.size())
        Logger::info("camera", "ready for another request");
}

void Camera::init()
{
    // Code to follow
    // Create the camera manager which is a pointer that needs to be released before it is deleted 
    cm = std::make_unique<libcamera::CameraManager>();
    cm->start();

    // Detect the available cameras and obtain the first one detected
    // They are accessible by index 
    auto cameras = cm->cameras();
    if (cameras.empty()) {
        throw std::runtime_error("no cameras connected");
    }

    std::string cameraId = cameras[0]->id();

    camera = cm->get(cameraId);
    /*
    * Note that `camera` may not compare equal to `cameras[0]`.
    * In fact, it might simply be a `nullptr`, as the particular
    * device might have disappeared (and reappeared) in the meantime.
    */

    // Lock the camera for the application 
    camera->acquire();

    // Configure da camera 
    // There are different enumerations for StreamRole, Raw, StillImage, VideoRecording, ViewFinder
    std::unique_ptr<libcamera::CameraConfiguration> config = camera->generateConfiguration( { libcamera::StreamRole::StillCapture } );
        
    // The generated camera configuration has a stream configuration for each role, the size
    // and format is adjusted for each instance.
    libcamera::StreamConfiguration &streamConfig = config->at(0);
    Logger::info("camera", "default viewfinder configuration is: " + streamConfig.toString());

    // Change configuration, if any changes are made, camera must validate before changing 
    // If the configuration can not be supported, the closest values are selected
    // This was CAMDEN RESOLUTION ! May want to adjust resolution ? 4056 x 3040
    streamConfig.size.width = WIDTH;
    streamConfig.size.height = HEIGHT;

    // Will return the adjusted config if not accepted or fail with invalid 
    config->validate();
    Logger::info("camera", "validated viewfinder configuration is: " + streamConfig.toString());

    // Configure the camera
    camera->configure(config.get());

    // Allocate FrameBuffers
    // You can just manually allocate memory but this seems kinda nice so I'm using it 
    allocator = new libcamera::FrameBufferAllocator(camera);

    int ret = allocator->allocate(streamConfig.stream());
    if (ret < 0) {
        throw std::runtime_error("can't allocate buffers");
    }

    size_t allocated = allocator->buffers(streamConfig.stream()).size();
    Logger::info("camera", "allocated " + std::to_string(allocated) + " buffers for stream");

    // Frame Capture 
    // You need the associated stream from the camera to the frame buffer then create a 
    // vector for requests for each frame to the camera 
    stream = streamConfig.stream();

    // Fill the request vector by creating request amount from camera and associate each with a buffer 
    for (auto &buffer : allocator->buffers(stream)) {
        std::unique_ptr<libcamera::Request> request = camera->createRequest();
        if (!request)
        {
            std::runtime_error("can't create request");
        }

        int ret = request->addBuffer(stream, buffer.get());
        if (ret < 0)
        {
            throw std::runtime_error("can't set buffer for request");
        }

        requests.push_back(std::move(request));
    }
    Logger::info("camera", "created " + std::to_string(requests.size()) + " requests");

    // Camera emits the requestCompleted signal, for all the buffers that the request 
    // contains is done. Order is always same as queued in. Slot function is created to 
    // handle the signal 
    camera->requestCompleted.connect(this, &Camera::request_complete);

    // Request queueing
    // Start the camera and queue requests to be processed !
    image_num = 0;
    libcamera::ControlList controls;
    // May have to adjust exposure time later cuz' outside has a big sun
    controls.set(libcamera::controls::ExposureTimeMode, libcamera::controls::ExposureTimeModeManual);
    controls.set(libcamera::controls::ExposureTime, CAM_EXPOSURE_TIME);
    camera->start(&controls);
    request_ready_count = requests.size();
    
    // Comment below is outdated (I think), but I'm keeping it in case it's not
    // Before, this was called from the main thread, so we had to sleep to keep
    // the program alive until the camera took its pictures. That's no longer the
    // case, and the main thread stays alive as long as we're in the flight loop,
    // so we no longer have to do anything here.

    // There is another thread created on start so that it decouples from main  
    // We only need to respond to the signals generated, create an event loop so that 
    // it will start capturing when the user wants to take an image.
    // For now to stop immediate termination, just pause for 10 seconds
    // For example can potentially hold the thread until we get to waypoint
    // Capture a frame or a couple ? so we get a good frame that the front end can choose the 
    // best one. Hold thread again until next request. USE SIGNALS
}

void Camera::take_picture() {
    if (request_ready_count != requests.size()) {
        throw std::runtime_error("camera not ready");
    }
    request_ready_count = 0;
    // We should only have one request, I think...
    // This worked before, so I won't mess with it though.
    // I believe we get one picture for each request, but right now we're doing
    // one request per buffer. Chances are we only have one buffer at this image
    // size though
    for (std::unique_ptr<libcamera::Request> &request : requests)
        camera->queueRequest(request.get());
}

void Camera::stop() {
    // Clean up and stop the application
    if (camera) camera->stop();
    if (allocator) {
        if (stream)
            allocator->free(stream);
        delete allocator;
    }
    if (camera) {
        camera->release();
        camera.reset();
    }
    if (cm) cm->stop();
}

void Camera::set_callback(std::function<void(std::string)> write_callback) {
    this->write_callback = std::make_optional(write_callback);
}

#endif
