cmake_minimum_required(VERSION 3.16)
project(Pilot VERSION 1.0)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -Wall -Wextra -Werror -g")
if(CMAKE_SYSTEM_PROCESSOR STREQUAL "aarch64")
    message(STATUS "Building for Pi (64-bit)")
    set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -O2")
    add_compile_definitions(IS_PI)
endif()
if(CMAKE_SYSTEM_PROCESSOR STREQUAL "armhf")
    message(STATUS "Building for Pi (32-bit)")
    set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -O2")
    add_compile_definitions(IS_PI)
endif()

find_package(PkgConfig REQUIRED)
include_directories(src)
file(GLOB_RECURSE SOURCES 
    "src/*.cpp"
)
list(FILTER SOURCES EXCLUDE REGEX ".*\\.test\\.cpp$")
list(FILTER SOURCES EXCLUDE REGEX ".*/main\\.cpp$")
add_library(pilot_lib ${SOURCES})

pkg_check_modules(LIBCAMERA QUIET IMPORTED_TARGET libcamera)
if(LIBCAMERA_FOUND)
    message(STATUS "Linking libcamera")
    include_directories(${LIBCAMERA_INCLUDE_DIRS})
    target_link_libraries(pilot_lib PkgConfig::LIBCAMERA)
    add_compile_definitions(HAS_LIBCAMERA)
else()
    message(STATUS "Skipping libcamera, mocks will be used")
endif()

find_path(wiringPi_INCLUDE_DIR wiringPi.h)
find_library(wiringPi_LIBRARY wiringPi)
if(wiringPi_INCLUDE_DIR AND wiringPi_LIBRARY)
    message(STATUS "Linking wiringPi")
    include_directories(${wiringPi_INCLUDE_DIR})
    target_link_libraries(pilot_lib ${wiringPi_LIBRARIES})
    add_compile_definitions(HAS_WIRINGPI)
else()
    message(STATUS "Skipping wiringPi, mocks will be used")
endif()

# Main executable
add_executable(pilot src/main.cpp)
target_link_libraries(pilot pilot_lib)

# Enable testing
find_package(GTest REQUIRED)
enable_testing()
file(GLOB_RECURSE TEST_SOURCES "src/*.test.cpp")
foreach(test_src ${TEST_SOURCES})
    get_filename_component(test_name ${test_src} NAME_WE)
    add_executable(${test_name}_test ${test_src})
    target_link_libraries(${test_name}_test pilot_lib GTest::gtest GTest::gtest_main)
    add_test(NAME ${test_name}_test COMMAND ${test_name}_test)
endforeach()

install(TARGETS pilot DESTINATION bin)