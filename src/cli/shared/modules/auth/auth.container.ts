import { ContainerModule } from 'inversify';
import { Component } from '../../types/index.js';
import { IAuthService } from './auth-service.interface.js';
import { DefaultAuthService } from './default-auth.service.js';
import { ExceptionFilter } from '../../libs/rest/index.js';
import { AuthExceptionFilter } from './auth.exception-filter.js';

export function createAuthContainer(): ContainerModule {
  return new ContainerModule((options) => {
    options.bind<IAuthService>(Component.AuthService).to(DefaultAuthService).inSingletonScope();
    options.bind<ExceptionFilter>(Component.AuthExceptionFilter).to(AuthExceptionFilter).inSingletonScope();
  });
}
