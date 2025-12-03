[Unit]
Description=Mount Data Partition
After=resize-and-format.service
Requires=resize-and-format.service

[Mount]
What=/dev/disk/by-label/${DATA_PART_LABEL}
Where=${DATA_MOUNT_POINT}
Type=vfat
Options=defaults,uid=1000,gid=1000,umask=0022

[Install]
WantedBy=multi-user.target
