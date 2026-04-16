# Pilot

This directory contains the autonomous piloting software for the drone. It is written in C++ and runs on the Raspberry Pi Zero 2 W onboard the drone. Its purpose is to send commands to the drone's Betaflight FC to control the drone, collect telemetry data (like battery life) from the FC, and collect data from sensors attached to the Pi (GPS and camera).

## Usage
Requires:
- `cmake`
- `gcc`
- `libgtest-dev` (Google Test)

Optional (*mocks will be used if these aren't installed*):
- `wiringpi`
- `libcamera-dev`

### Build (local architecture)
```sh
# One-time setup:
mkdir build && cd build
cmake ..

# Normally:
make
```

### Build (Pi)
```sh
# One-time setup:
mkdir build-pi && cd build-pi
cmake -DCMAKE_TOOLCHAIN_FILE=pi-toolchain.cmake ..

# Normally:
make
```

### Test
```sh
# One-time setup:
mkdir build && cd build
cmake ..

# Normally:
make
make test
```
