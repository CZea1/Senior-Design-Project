#!/bin/bash
set -e

if [ ! -d rpi-image-gen ]; then
    git clone https://github.com/raspberrypi/rpi-image-gen
fi
cd rpi-image-gen
sed -i 's|binfmt_misc_required=1|binfmt_misc_required=0|g' ./lib/dependencies.sh
sed -i "s|%password%|$PI_PASSWORD|g" ../image/config/pilot.yaml
./rpi-image-gen build -S ../image/ -c pilot.yaml