[Unit]
Description=Resize Root FS and Create Data Partition
DefaultDependencies=no
After=systemd-remount-fs.service
Before=local-fs-pre.target
ConditionPathExists=!/var/lib/resize-and-format.done

[Service]
Type=oneshot
ExecStart=/usr/local/bin/resize-and-format.sh
Environment="ROOT_PART_SIZE=${ROOT_PART_SIZE}"
Environment="DATA_PART_LABEL=${DATA_PART_LABEL}"
RemainAfterExit=yes

[Install]
WantedBy=sysinit.target
