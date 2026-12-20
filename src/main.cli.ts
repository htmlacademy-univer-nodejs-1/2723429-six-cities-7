#!/usr/bin/env node

import {CliApplication, GenerateCommand, HelpCommand, VersionCommand} from './cli/index.js';
import {ImportCommand} from './cli/commands/import.command.js';
import {getErrorMessage} from './cli/shared/helpers/index.js';

async function bootstrap(): Promise<void> {
  const cliApplication = new CliApplication();
  cliApplication.registerCommands([
    new HelpCommand(),
    new VersionCommand(),
    new ImportCommand(),
    new GenerateCommand()
  ]);

  try {
    await cliApplication.processCommand(process.argv);
  } catch (error: unknown) {
    console.error(getErrorMessage(error));
    process.exitCode = 1;
  }
}

void bootstrap();
