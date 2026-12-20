import {config } from 'dotenv';
import { IConfig } from './config.interface.js';
import {ILogger} from '../../logger/index.js';
import {configRestSchema, RestSchema} from './rest.schema.js';
import {injectable, inject} from 'inversify';
import {Component} from '../../types/index.js';


@injectable()
export class RestConfig implements IConfig<RestSchema> {
  private readonly config: RestSchema;

  constructor(
    @inject(Component.Logger) private readonly logger: ILogger
  ) {
    const parsedOutput = config();

    const envFileIsMissing = parsedOutput.error &&
      'code' in parsedOutput.error &&
      parsedOutput.error.code === 'ENOENT';

    if (parsedOutput.error && !envFileIsMissing) {
      throw new Error('Can\'t read .env file. Perhaps the file does not exists.');
    }
    configRestSchema.load({});
    configRestSchema.validate({allowed: 'strict', output: this.logger.info});

    this.config = configRestSchema.getProperties();
    this.logger.info(envFileIsMissing ? 'Using process environment variables.' : '.env file found and successfully parsed!');
  }

  public get<T extends keyof RestSchema>(key: T): RestSchema[T] {
    return this.config[key];
  }
}
