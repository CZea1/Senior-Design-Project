#include <iomanip>
#include <iostream>
#include <memory>
#include <thread>

#include <libcamera/libcamera.h>

using namespace libcamera;
using namespace std::chrono_literals;

// Global shared pointer varaible for callbacks 
static std::shared_ptr<Camera> camera;

// Event handling and callbacks
static void requestComplete(Request *request)
{
    // Avoid processing invalid data, for the enum there is 
    if (request->status() == Request::RequestCancelled) return;

    // If request is good, create a map of frame buffer instances associated with the stream 
    // Iterating through the map inspects each completed buffer in the request and access metadata
    const std::map<const Stream *, FrameBuffer *> &buffers = request->buffers();

    // Get the metadata from each buffer which has capture status, timestamp, and bytes 
    for (auto bufferPair : buffers) {
        FrameBuffer *buffer = bufferPair.second;
        const FrameMetadata &metadata = buffer->metadata();
        
        // Print the frame sequence number with the bytes 
        std::cout << " seq: " << std::setw(6) << std::setfill('0') << metadata.sequence << " bytesused: ";

        // unsigned int nplane = 0;
        for (auto &plane : buffer->planes())
        {
            // std::cout << plane.bytesused;
            ssize_t bytes_read;
            char buf[1024];
                std::cout << "almost in";
            while ((bytes_read = read(plane.fd.get(), buf, sizeof(buf) - 1)) > 0) {
                std::cout << "never in";
                // buffer[bytes_read] = '\\0';
                std::cout << buf;
            }
            // if (++nplane < metadata.planes().size()) std::cout << "/";
        }

        std::cout << std::endl;
    }
    
    // Write image data to disk
    // // Create new filesink class, pref move this out of this function so it doesnt make new instance every time
    // FileSink fs = new FileSink(camera, buffers);
    // // There is .dng and .ppm, dng is compressed and ppm is raw idk which one to do ? Can just set empty and will choose default
    // // const std::string pattern = ".dng";
    // int ret = fs->setFilePattern();
    // if (ret != 0) {
    //     return -EINVAL;
    // }
    // // Configure, give it a cameraconfiguration

    // if(ret = fs->configure(camera->) < 0) return ret;

    // // Map buffer, give it a framebuffer

    // // Process request, give it a request

    // // Write a buffer, give it a stream, framebuffer, and controllist


    // Can now reuse and requeue again  
    request->reuse(Request::ReuseBuffers);
    camera->queueRequest(request);

}

int main()
{
    // Code to follow
    // Create the camera manager which is a pointer that needs to be released before it is deleted 
    std::unique_ptr<CameraManager> cm = std::make_unique<CameraManager>();
    cm->start();

    // Iterate the available cameras in the system 
    for (auto const &camera : cm->cameras())
    std::cout << camera->id() << std::endl;

    // Detect the available cameras and obtain the first one detected
    // They are accessible by index 
    auto cameras = cm->cameras();
    if (cameras.empty()) {
        std::cout << "No cameras were identified on the system." << std::endl;
        cm->stop();
        return EXIT_FAILURE;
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
    std::unique_ptr<CameraConfiguration> config = camera->generateConfiguration( { StreamRole::StillCapture } );

    // The generated camera configuration has a stream configuration for each role, the size
    // and format is adjusted for each instance.
    StreamConfiguration &streamConfig = config->at(0);
    std::cout << "Default viewfinder configuration is: " << streamConfig.toString() << std::endl;

    // Change configuration, if any changes are made, camera must validate before changing 
    // If the configuration can not be supported, the closest values are selected
    // This was CAMDEN RESOLUTION ! May want to adjust resolution ? 4056 x 3040
    streamConfig.size.width = 2560;
    streamConfig.size.height = 1440;

    // Will return the adjusted config if not accepted or fail with invalid 
    config->validate();
    std::cout << "Validated viewfinder configuration is: " << streamConfig.toString() << std::endl;

    // Configure the camera
    camera->configure(config.get());


    // Allocate FrameBuffers
    // You can just manually allocate memory but this seems kinda nice so I'm using it 
    FrameBufferAllocator *allocator = new FrameBufferAllocator(camera);

    // for (StreamConfiguration &cfg : *config) {
        int ret = allocator->allocate(streamConfig.stream());
        if (ret < 0) {
            std::cerr << "Can't allocate buffers" << std::endl;
            return -ENOMEM;
        }

        size_t allocated = allocator->buffers(streamConfig.stream()).size();
        std::cout << "Allocated " << allocated << " buffers for stream" << std::endl;
    // }


    // Frame Capture 
    // You need the associated stream from the camera to the frame buffer then create a 
    // vector for requests for each frame to the camera 
    Stream *stream = streamConfig.stream();
    const std::vector<std::unique_ptr<FrameBuffer>> &buffers = allocator->buffers(stream);
    std::vector<std::unique_ptr<Request>> requests;


    // Fill the request vector by creating request amount from camera and associate each with a buffer 
    for (unsigned int i = 0; i < buffers.size(); ++i) {
        std::unique_ptr<Request> request = camera->createRequest();
        if (!request)
        {
            std::cerr << "Can't create request" << std::endl;
            return -ENOMEM;
        }

        const std::unique_ptr<FrameBuffer> &buffer = buffers[i];
        int ret = request->addBuffer(stream, buffer.get());
        if (ret < 0)
        {
            std::cerr << "Can't set buffer for request"
                << std::endl;
            return ret;
        }

        requests.push_back(std::move(request));
    }


    // Camera emits the requestCompleted signal, for all the buffers that the request 
    // contains is done. Order is always same as queued in. Slot function is created to 
    // handle the signal 
    camera->requestCompleted.connect(requestComplete);


    // Request queueing
    // Start the camera and queue requests to be processed !
    camera->start();
    for (std::unique_ptr<Request> &request : requests)
        camera->queueRequest(request.get());

    // There is another thread created on start so that it decouples from main  
    // We only need to respond to the signals generated, create an event loop so that 
    // it will start capturing when the user wants to take an image.
    // For now to stop immediate termination, just pause for three seconds
    std::this_thread::sleep_for(100ms);
    // For example can potentially hold the thread until we get to waypoint
    // Capture a frame or a couple ? so we get a good frame that the front end can choose the 
    // best one. Hold thread again until next request. USE SIGNALS


    // Clean up and stop the application
    camera->stop();
    allocator->free(stream);
    delete allocator;
    camera->release();
    camera.reset();
    cm->stop();

    return 0;
}

