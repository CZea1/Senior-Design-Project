#ifndef _MSP_HPP
#define _MSP_HPP

#include <cstdint>
#include <map>

enum MSPType {
    MSP_TYPE_REQ = '<',
    MSP_TYPE_RESP = '>',
    MSP_TYPE_ERR = '!'
};

/**
 * Some preprocessor magic to give us a map from MSP ID to name.
 * This lets us validate that we can actually receive incoming messages,
 * and gives us the nice logs for debugging later.
 * 
 * General approach from https://stackoverflow.com/a/29561365
 */
#define X_FUNCTIONS \
    X(MSP_INVALID, 0) /* custom, indicates message we can't handle */ \
    X(MSP_API_VERSION, 1)

enum MSPFunction {
#define X(name, id) name = id,
    X_FUNCTIONS
#undef X
};

static inline const std::map<uint16_t, const char *> MSP_FUNCTION_NAMES = {
#define X(name, id) {id, #name},
    X_FUNCTIONS
#undef X
};

class MSPMessage {
    public:
    MSPMessage(MSPType type, MSPFunction function, uint16_t size);
    MSPMessage(int fd);
    ~MSPMessage();

    MSPType type;
    MSPFunction function;
    uint16_t raw_function_id;

    uint8_t *payload;
    uint16_t payload_size;


    void send(int fd);
};

#endif