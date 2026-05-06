// import * as readline from 'readline';

// https://gist.github.com/zentala/1e6f72438796d74531803cc3833c039c
function formatBytes(bytes: number, dec: number = 2): string {
   if(bytes == 0) return '0 Bytes';
   var k = 1000,
       dm = dec || 2,
       sizes = ['Bytes', 'KiB', 'MiB', 'GiB', 'TiB'],
       i = Math.floor(Math.log(bytes) / Math.log(k));
   return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export interface Location {
    latitude: number;
    longitude: number;
    altitude: number;
};

export enum LogType {
    START = "START",
    STOP = "STOP",
    DRONE_STATUS = "DRONE_STATUS",
    WAYPOINT_REACHED = "WAYPOINT_REACHED",
    IMAGE_CAPTURED = "IMAGE_CAPTURED",
    PAUSE = "PAUSE",
    RESUME = "RESUME",
    DONE = "DONE"
};

export interface DroneStatusLog {
    battery: number;
    location: Location;
};

export interface WaypointReachedLog {
    waypoint_i: number;
};

export interface ImageCapturedLog {
    id: number;
}

export interface PauseLog {
    reason: string;
    waypoint_i: number;
};

export interface ResumeLog {
    waypoint_i: number;
}

export interface DroneLog {
    type: LogType;
    time: number;
    drone_status?: DroneStatusLog;
    waypoint_reached?: WaypointReachedLog;
    image_captured?: ImageCapturedLog;
    pause?: PauseLog;
    resume?: ResumeLog;
};

export interface GlobalConfig {
    next_flight?: number;
    return_battery: number;
    samples: number;
};

export interface FlightConfig {
    flight_id: number;
    waypoints: Location[];
    home: Location;
    night: boolean;
};

export class Drive {
    public name: string;
    public mountpoint: string;
    public size: string;

    constructor(name: string, mountpoint: string, size: number) {
        this.name = name;
        this.mountpoint = mountpoint;
        this.size = formatBytes(size, 1);
    }
}

export class DataManager {
    private selectedDrive: Drive | null = null;
    private globalConfig: GlobalConfig | null = null;
    private flightConfigs: Map<number, FlightConfig> = new Map();
    
    constructor() {}

    public async fetchDrives(): Promise<Drive[]> {
        const drives = await window.drivelist.list();
        const res: Drive[] = [];
        for (const drive of drives) {
            if (drive.isSystem) {
                continue;
            }

            if (drive.mountpoints.length === 0) {
                continue;
            }

            const name = drive.description;
            const mountpoint = drive.mountpoints[0].path;
            const size = drive.size ?? 0;
            res.push(new Drive(name, mountpoint, size));
        }
        return res;
    }

    public selectDrive(drive: Drive) {
        this.selectedDrive = drive;
    }

    public getCachedGlobalConfig(): GlobalConfig {
        if (!this.globalConfig) {
            throw new Error("global config not loaded");
        }
        return this.globalConfig;
    }

    public async getGlobalConfig(): Promise<GlobalConfig> {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        if (this.globalConfig) {
            return this.globalConfig;
        }
        const path = `${this.selectedDrive.mountpoint}/data/in/config.json`;
        const data = await window.fs.readFile(path, 'utf-8');
        if (data === null) {
            throw new Error("could not read log file");
        }
        this.globalConfig = JSON.parse(data) as GlobalConfig;
        return this.globalConfig;
    }

    public async setGlobalConfig(config: GlobalConfig): Promise<void> {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        const path = `${this.selectedDrive.mountpoint}/data/in/config.json`;
        const data = JSON.stringify(config, null, 4);
        await window.fs.writeFile(path, data, 'utf-8');
        if (config.next_flight && !Number.isInteger(config.next_flight)) {
            throw new Error("next flight ID must be an integer");
        }
        this.globalConfig = config;
    }

    public async getFlightConfig(flightId: number): Promise<FlightConfig> {
        if (!Number.isInteger(flightId)) {
            throw new Error("flight ID must be an integer");
        }
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        if (this.flightConfigs.has(flightId)) {
            return this.flightConfigs.get(flightId)!;
        }
        const path = `${this.selectedDrive.mountpoint}/data/in/flights/${flightId}.json`;
        const data = await window.fs.readFile(path, 'utf-8');
        if (data === null) {
            throw new Error("could not read log file");
        }
        const config = JSON.parse(data) as FlightConfig;
        this.flightConfigs.set(flightId, config);
        return config;
    }

    public getCachedFlightConfig(flightId: number): FlightConfig {
        if (!Number.isInteger(flightId)) {
            throw new Error("flight ID must be an integer");
        }
        if (!this.flightConfigs.has(flightId)) {
            throw new Error("flight config not loaded");
        }
        return this.flightConfigs.get(flightId)!;
    }

    public async setFlightConfig(config: FlightConfig): Promise<void> {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        const path = `${this.selectedDrive.mountpoint}/data/in/flights/${config.flight_id}.json`;
        const data = JSON.stringify(config, null, 4);
        await window.fs.writeFile(path, data, 'utf-8');
        if (!Number.isInteger(config.flight_id)) {
            throw new Error("flight ID must be an integer");
        }
        this.flightConfigs.set(config.flight_id, config);
    }

    public async listConfiguredFlights(): Promise<number[]> {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        const path = `${this.selectedDrive.mountpoint}/data/in/flights/`;
        const files = await window.fs.listFiles(path);
        if (files === null) {
            return [];
        }
        const flightIds: number[] = [];
        for (const file of files) {
            const strId = file.split('/').pop()!.split('.json')[0];
            const id = parseInt(strId);
            if (isNaN(id)) {
                continue;
            }
            flightIds.push(id);
        }
        return flightIds;
    }

    public async listCompletedFlights(): Promise<number[]> {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        const path = `${this.selectedDrive.mountpoint}/data/out/`;
        const files = await window.fs.listFiles(path);
        if (files === null) {
            return []
        }
        const flightIds: number[] = [];
        for (const file of files) {
            const strId = file.split('/').pop()!;
            const id = parseInt(strId);
            if (isNaN(id)) {
                continue;
            }
            flightIds.push(id);
        }
        return flightIds;
    }

    public async getLogs(flightId: number): Promise<DroneLog[]> {
        if (!Number.isInteger(flightId)) {
            throw new Error("flight ID must be an integer");
        }
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        const path = `${this.selectedDrive.mountpoint}/data/out/${flightId}/log.jsonl`;
        const data = await window.fs.readFile(path, 'utf-8');
        if (data === null) {
            throw new Error("could not read log file");
        }
        const lines = data.split('\n');
        const logs: DroneLog[] = [];
        for (const line of lines) {
            if (line.trim().length === 0) continue;
            logs.push(JSON.parse(line) as DroneLog);
        }
        return logs;
    }

    public imagePathFor(flightId: number, imageId: number): string {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        return `${this.selectedDrive.mountpoint}/data/out/${flightId}/images/${imageId}.jpg`;
    }

    public async imageBytesFor(flightId: number, imageId: number): Promise<Buffer> {
        if (!this.selectedDrive) {
            throw new Error("no drive selected");
        }
        const path = this.imagePathFor(flightId, imageId);
        return await window.fs.readFileBytes(path);
    }
}
