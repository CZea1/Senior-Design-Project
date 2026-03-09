[Unit]
Description=Pilot
After=multi-user.target

[Service]
User=$PILOT_USER
Environment="XDG_RUNTIME_DIR=$PILOT_RUNDIR"
Restart=always
ExecStart=$PILOT_RUNDIR/$PILOT_BIN
StandardError=append:/data/pilot.log
StandardOutput=append:/data/pilot.log

[Install]
WantedBy=default.target