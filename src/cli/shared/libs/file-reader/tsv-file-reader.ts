import { FileReader } from './file-reader.interface.js';
import {createReadStream} from 'node:fs';

const CHUNK_SIZE = 16384;

export class TSVFileReader implements FileReader {
  constructor(private readonly filename: string) {
  }

  public async read(onLine: (line: string) => Promise<void>): Promise<number> {
    const readStream = createReadStream(this.filename, {
      encoding: 'utf8',
      highWaterMark: CHUNK_SIZE,
    });

    let remainingData = '';
    let nextLinePosition = -1;
    let importedRowCount = 0;
    const processLine = async (line: string): Promise<void> => {
      const normalizedLine = line.endsWith('\r') ? line.slice(0, -1) : line;

      if (!normalizedLine.trim()) {
        return;
      }

      await onLine(normalizedLine);
      importedRowCount++;
    };

    for await (const chunk of readStream) {
      remainingData += chunk.toString();

      while ((nextLinePosition = remainingData.indexOf('\n')) >= 0) {
        const completeRow = remainingData.slice(0, nextLinePosition);
        remainingData = remainingData.slice(nextLinePosition + 1);
        await processLine(completeRow);
      }
    }

    if (remainingData.length > 0) {
      await processLine(remainingData);
    }

    return importedRowCount;
  }
}
