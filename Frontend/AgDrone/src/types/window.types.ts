declare global {
  interface Window {
    fs: {
      readFile: (path: string, encoding?: string) => Promise<string>;
      readFileBytes: (path: string) => Promise<Buffer>;
      writeFile: (path: string, data: string, encoding?: string) => Promise<void>;
      listFiles: (path: string) => Promise<string[]>;
    };
    drivelist: {
      list: () => Promise<any[]>;
    };
  }
}

export {};