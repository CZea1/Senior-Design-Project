# [The AI-IADSSCHHM™](https://sdmay26-20.sd.ece.iastate.edu/)

An agricultural autonomous drone project that collects and analyzes images of crop fields to gather insights on crop growth and health.

## [Frontend](Frontend/)
Compiles to desktop platforms (Windows, Mac, Linux) using Electron. Written with React + Vite.

## [Backend](Backend/)
Nothing yet :)

## [Drone](Drone/)
Written in C++ and compiles to native architectures for testing, Raspberry Pi (with libgpio) for use on the drone. 
CI automatically builds Raspberry Pi images that can be flashed to the Pi onboard the drone for control.