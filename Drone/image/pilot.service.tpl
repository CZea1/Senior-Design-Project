[Unit]
Description=Pilot
After=multi-user.target

[Service]
User=$PILOT_USER
TTYPath=/dev/tty1
Environment="XDG_RUNTIME_DIR=$PILOT_RUNDIR"
Restart=always
ExecStart=$PILOT_RUNDIR/$PILOT_BIN
StandardError=journal
StandardOut=journal

[Install]
WantedBy=default.target