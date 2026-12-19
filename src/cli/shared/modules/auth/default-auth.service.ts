import { inject, injectable } from 'inversify';
import { createSecretKey } from 'node:crypto';
import { SignJWT } from 'jose';
import { Component } from '../../types/index.js';
import { ILogger } from '../../logger/index.js';
import { IConfig, RestSchema } from '../../libs/config/index.js';
import { IUserService } from '../user/index.js';
import { LoginUserDto } from '../user/dto/login-user.dto.js';
import { UserDocument } from '../user/index.js';
import { IAuthService } from './auth-service.interface.js';
import { JWT_ALGORITHM, JWT_EXPIRED } from './auth.constant.js';
import { UserNotFoundException, UserPasswordIncorrectException } from './errors/index.js';

@injectable()
export class DefaultAuthService implements IAuthService {
  constructor(
    @inject(Component.Logger) private readonly logger: ILogger,
    @inject(Component.UserService) private readonly userService: IUserService,
    @inject(Component.Config) private readonly config: IConfig<RestSchema>,
  ) {}

  public async authenticate(user: UserDocument): Promise<string> {
    const secret = createSecretKey(this.config.get('JWT_SECRET'), 'utf-8');
    return new SignJWT({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    })
      .setProtectedHeader({ alg: JWT_ALGORITHM })
      .setIssuedAt()
      .setExpirationTime(JWT_EXPIRED)
      .sign(secret);
  }

  public async verify(credentials: LoginUserDto): Promise<UserDocument> {
    const user = await this.userService.findByEmail(credentials.email);

    if (!user) {
      this.logger.warn(`Authentication failed for ${credentials.email}`);
      throw new UserNotFoundException();
    }

    if (!user.verifyPassword(credentials.password, this.config.get('SALT'))) {
      this.logger.warn(`Incorrect password for ${credentials.email}`);
      throw new UserPasswordIncorrectException();
    }

    return user;
  }
}
