#include <iomanip>
#include <iostream>
#include <memory>
#include <thread>
#include <cstring>
#include <format>
#include <sys/stat.h>
#include <fcntl.h>
#include <sys/mman.h>
#include <image.hpp>

#define WIDTH 2560
#define HEIGHT 1440
#define Y_STRIDE WIDTH
#define U_STRIDE (WIDTH/2)
#define V_STRIDE (WIDTH/2)

#define Y_P 0
#define U_P 1
#define V_P 2

#include <libcamera/libcamera.h>

using namespace libcamera;
using namespace std::chrono_literals;

// Global shared pointer varaible for callbacks 
static std::shared_ptr<Camera> camera;
// Global int variable for image number cuz im dumb and dont know what shared pointers are
static int image_num;

// Write image data to disk
static void writeData(const FrameBuffer *buffer) 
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
    for (const FrameBuffer::Plane &plane : buffer->planes())
    {
        // Retreive the static plane descriptors
        pfd = plane.fd.get();
        if (pfd == -1)
            std::cerr << "failed to retreive plane file descriptor" << std::endl;

        // To obtain the file size
        if (fstat(pfd, &sb) == -1)
            perror("fstst");

        std::cout << "plane offset: " << plane.offset << std::endl;

        // offset = plane.offset;
        // pa_offset = offset & ~(sysconf(_SC_PAGE_SIZE) - 1);
        // // Offset for mmap() must be page alligned 
        // size_t delta = offset - pa_offset;
        // size_t pa_length = delta + plane.length;

        // if (offset >= sb.st_size) 
        //     std::cerr << "offset is past end of file" << std::endl;
        
        // length = plane.length;
        // if (offset + length > sb.st_size)
        //     length = sb.st_size - offset;
        //     // Can't display bytes past end of file

        planes[plane_num] = (char *) mmap(nullptr, plane.length, PROT_READ, MAP_SHARED, pfd, plane.offset);
        if (planes[plane_num] == MAP_FAILED)
            perror("mmap");
        plane_lengths[plane_num] = plane.length;
            
        // std::cout << "herro" << std::endl;
        // SEG FAULT HERE !
        // planes[plane_num] = new char[plane.length];
        // std::memcpy(planes[plane_num], (char*) addr, plane.length);
        // // std::cout << "you died" << std::endl;
        // // s = write(Y, (char*)addr + offset - pa_offset, length);

        // munmap(addr, plane.length);
        plane_num++;
    }
    image_num++;
    path = std::format("images/image{}.jpg", image_num);
    // std::cout << "wow" << std::endl;  
    // writer.write(WIDTH, HEIGHT, reinterpret_cast<char *>(planes[Y_P]), Y_STRIDE, reinterpret_cast<char *>(planes[Y_P]), U_STRIDE, reinterpret_cast<char *>(planes[V_P]), V_STRIDE, path);
    writer.write(WIDTH, HEIGHT, planes[Y_P], Y_STRIDE, planes[U_P], U_STRIDE, planes[V_P], V_STRIDE, path);
    std::cout << "nope" << std::endl;  
    for (int i = 0; i < 3; i++) {
        munmap(planes[i], plane_lengths[i]);
    }
}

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
        writeData(buffer);
        
        // Print the frame sequence number with the bytes 
        std::cout << " seq: " << std::setw(6) << std::setfill('0') << metadata.sequence << " bytesread: ";

        unsigned int nplane = 0;
        for (const FrameMetadata::Plane &plane : metadata.planes())
        {
            std::cout << plane.bytesused;
            if (++nplane < metadata.planes().size()) std::cout << "/";
        }

        std::cout << std::endl;
        
    }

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
            std::cerr << "Can't set buffer for request" << std::endl;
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
    image_num = 0;
    libcamera::ControlList controls;
    controls.set(libcamera::controls::ExposureTimeMode, libcamera::controls::ExposureTimeModeManual);
    controls.set(libcamera::controls::ExposureTime, 33000);
    camera->start(&controls);
    for (std::unique_ptr<Request> &request : requests)
        camera->queueRequest(request.get());

    // There is another thread created on start so that it decouples from main  
    // We only need to respond to the signals generated, create an event loop so that 
    // it will start capturing when the user wants to take an image.
    // For now to stop immediate termination, just pause for 10 seconds
    std::this_thread::sleep_for(10000ms);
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

