[Back to docs](README.md)

---

# Using XPlane
The INAV flight controller software that our drone uses implements Software in the Loop (SITL),
which allows us to simulate the full flight controller with a flight sim. The cheapest one that
INAV supports is XPlane 11.

We implemented mock interfaces in the drone software that allow it to connect to INAV SITL, so you
can simulate complete flights via software and see how the drone would react in the real world.

I logged 12 hours on XPlane trying to figure all this out, so hopefully this guide helps.

## Get XPlane
We got XPlane from Steam during a Steam sale. It drops to $10, otherwise it's $30.

## Install the INAV plane
Follow the setup steps here: https://github.com/RomanLut/INAV-X-Plane-HITL/blob/main/doc/setup.md

Ignore any INAV configuration for now.

## Get it to run on Linux
If you're trying to run it on Linux, this is what we discovered:
```
HOW TO MAKE XPLANE LINUS

INSTALL gamescope,
DOWNLOAD THIS FILE https://raw.githubusercontent.com/datafl4sh/xpfix/refs/heads/master/xpfix.c,
COMPILE IT gcc -O3 -shared -o xpfix.so xpfix.c,
COPY xpfix.so TO GAME FOLDER (FOR ME IS /home/$USER/.local/share/Steam/steamapps/common/X-Plane 11),
SET XPLANE LAUNCH OPTIONS TO gamescope -W 1920 -H 1080 -- env LD_PRELOAD="xpfix.so" %command%,
DOWNLOAD https://github.com/RomanLut/INAV-X-Plane-HITL/releases/download/v1.5.0/Aircraft.zip,
UNZIP,
OPEN Aircraft/Extra Aircraft, COPY NK_FPVSurfwing FOLDER,
PUT IN GAME FOLDER/Aircraft/Extra Aircraft (ie should have /home/$USER/.local/share/Steam/steamapps/common/X-Plane 11/Aircraft/Extra Aircraft/NK_FPVSurfwing),
RUN GAME,
GO SETTINGS -> NETWORK -> MAKE SURE TOGGLE IS SET TO Accept incoming connections AT BOTTOM -> MAKE SURE Port we receive on (legacy) = 49000
```

## Get INAV Configurator
You'll need to install INAV Configurator, SITL is bundled with it.

There's apparently a bug in v7 (which is what the drone uses) that makes it impossible to
fly reliably with SITL. I used 9.0.2, which worked fine. Not sure there's actually any
problem with v7.


## Configure INAV
Under the INAV Configurator's SITL tab, click Start. This opens up a TCP connection for the MSP protocol. On the top right, next to `Connect`, change the connection mode to TCP, then set the IP:Port to `localhost:5761`. Hit connect.

Note that you only have to do the steps below once, it'll save them for future sessions.

1. Initially, you should see a page that asks you to select a drone type. Pick `Airplane with a Tail`.
1. Skip all of the wizard steps after that.
1. Go to the `Mixer` tab. 
1. Delete number 2 from the `Servo Mixer`.
1. `Save and Reboot`.
1. Go to the `Outputs` tab. 
1. Click `Enable motor and servo output`.
1. Enable `Reverse` under `Servo 1`.
1. `Save and Reboot`.
1. Go to the `Ports` tab. 
1. Enable `MSP` under the `Data` tab for `UART3`. Ignore the warning.
1. Set `Peripherals` to `MSP DisplayPort` under `UART4`.
1. `Save and Reboot`.
1. Go to the `Tuning` tab.
1. Under `Roll` and `Pitch`, set `Proportional = 5`, `Integral = 2`, `Derivative = 2`, `FeedForward = 50`.
1. `Save`.
1. At the top, pick `Rates & Expo`.
1. Under `Stabilized Rates`, set `Roll` and `Pitch` to 200.
1. `Save`.
1. Go to the `Receiver` tab.
1. Under `Receiver Mode`, set `Receiver type` to `MSP`.
1. `Save and Reboot`.
1. Go to the `GPS` tab.
1. Enable `GPS for navigation and telemetry`.
1. Set the protocol to `FAKE`.
1. `Save and Reboot`.
1. Go to the `Modes` tab.
1. Under `ARM`, add a range. Set the channel to `CH5`, and slide min to `1700`, max to `2000`.
1. Under `NAV WP`, add a range. Set the channel to `CH6`, and slide min to `1700`, max to `2000`.
1. Under `NAV LAUNCH`, add a range. Set the channel to `CH7`, and slide min to `1700`, max to `2000`.

## Start XPlane
1. Stop the simulator if it's running.
1. Launch XPlane.
1. Under `Settings` -> `General`, set `Flight models per frame` to `10`. 
1. Start a new flight.
1. Near the top right, check `Show extra aircraft from old versions`.
1. Pick the `INAV Surfwing`, then `Start Flight`, wait for it to load.
1. In INAV, go to the SITL tab.
1. Click `Enable simulator`.
1. Set `Simulator Port` to `49000`.
1. Click `Start`.
1. Go back to XPlane.
1. Press `ESC` -> `Plugins` tab -> `INAV HITL/SITL` -> `Link` -> `Connect to SITL` -> `UART0`.
1. The INAV on screen display overlay should appear.

## Start the drone software simulator
If you build the drone software on a device that:
- Does not have `libcamera`
- Does not have `wiringpi`

then the simulator code will be linked rather than real serial/camera connections.
You'll see a warning while building if that's the case (`task drone:build`), and
also when running.

With a simulator build, `cd Drone` and `./build/pilot 127.0.0.1 5762`.
You're now connected to INAV.

## Takeoff procedure
Taking off the plane in XPlane is weird. Since there's no controller in SITL, we implemented a
fake one in the drone software (if simulator mode is enabled) that lets you change drone modes
and apply throttle. To launch the drone from the pilot software:
- Enable NAV LAUNCH mode by pressing `l` -> `ENTER`
- Arm the drone by pressing `a` -> `ENTER`
- Apply throttle by pressing `l` -> `ENTER`
- Tell the drone to take off by going to XPlane -> `ESC` -> `Plugins` tab -> `INAV HITL/SITL` -> `Actions` -> `Autolaunch kick 4g`
- The drone will take off, then level out after a bit
- Once that happens, press `n` -> `ENTER` to turn on NAV WP mode. The pilot software will take over at that point.

## Data
Instead of writing to an SD card, data will be read/written from the `data` folder in `Drone/`. There's a default `in` flight config that flies around the Seattle default airport that XPlane uses. Output data will also end up in that folder, including flight logs and fake images.
