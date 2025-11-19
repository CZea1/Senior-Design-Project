cmake_minimum_required(VERSION 3.16)
project(Pilot VERSION 1.0)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -Wall -Wextra -Werror -g")
if(CMAKE_SYSTEM_PROCESSOR STREQUAL "aarch64")
    message(STATUS "Building for Pi Zero 2 W (ARM64)")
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

if(CMAKE_SYSTEM_PROCESSOR STREQUAL "aarch64")
    target_link_libraries(pilot_lib wiringPi)
endif()

# Main executable
add_executable(pilot src/main.cpp)
target_link_libraries(pilot pilot_lib)

# Enable testing
if(NOT CMAKE_CROSSCOMPILING)
    find_package(GTest REQUIRED)
    enable_testing()
    file(GLOB_RECURSE TEST_SOURCES "src/*.test.cpp")
    add_executable(pilot_tests ${TEST_SOURCES})
    target_link_libraries(pilot_tests pilot_lib GTest::gtest GTest::gtest_main)
    add_test(NAME unit_tests COMMAND pilot_tests)
    add_custom_target(test_run
        COMMAND ${CMAKE_CTEST_COMMAND} --verbose
        DEPENDS pilot_tests
    )
endif()

install(TARGETS pilot DESTINATION bin)