export interface FileReader {
  read(onLine: (line: string) => Promise<void>): Promise<number>;
}
