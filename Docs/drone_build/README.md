[Back to docs](../README.md)

---

## Drone Build
The base drone we used is the [Flywoo Explorer LR 4 O3](https://flywoo.net/products/explorer-lr-4-hd-dji-o3-micro-long-range-without-o3-air-unit?sku=18057623860669013719802494), without the DJI O3 module. We installed a
[Raspberry Pi Zero 2W](https://a.co/d/0cHV4Yud) and a [Pi HQ Camera](https://a.co/d/06CGrTyH) in place of the O3 module.

A CAD model of the camera/Pi mounts and how they attach to the drone is available in [Onshape](https://cad.onshape.com/documents/583d10c46658197e5c6e79bd/w/d54f01f04aab66365a7a9c8c/e/95425369f82541caf63f968b?renderMode=0&uiState=699f6fe73d0d04c7306e8a88).

Exported `x_t` parasolid files for the mounts are also stored in this repository:
- [AI-IADSSCHHM - Camera Mount V1.x_t](./AI-IADSSCHHM%20-%20Camera%20Mount%20V1.x_t)
- [AI-IADSSCHHM - Lower Pi Mount V1.x_t](./AI-IADSSCHHM%20-%20Lower%20Pi%20Mount%20V1.x_t)
- [AI-IADSSCHHM - Upper Pi Mount V1.x_t](./AI-IADSSCHHM%20-%20Upper%20Pi%20Mount%20V1.x_t)

For best results, they should be printed with TPU filament. We used:
- 0.2mm layers
- 0.4mm nozzle
- 4 wall layers
- 60% gyroid infill

They're attached to the drone with 4 M2x30 screws through the four holes on
the drone. The camera is attached to the mount with 4 M2x8 screws, and the Pi
is attached with some nylon M2.5x6 screws.