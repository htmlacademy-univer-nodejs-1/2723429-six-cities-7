import { inject, injectable } from 'inversify';
import { Request, Response } from 'express';
import {
  BaseController,
  HttpMethod,
  ValidateDtoMiddleware,
  UploadFileMiddleware,
  PrivateRouteMiddleware,
  AnonymousRouteMiddleware,
} from '../../libs/rest/index.js';
import { ILogger } from '../../logger/index.js';
import { Component } from '../../types/index.js';
import { CreateUserRequest } from './create-user-request.type.js';
import { HttpError } from '../../libs/rest/index.js';
import { IUserService } from './user-service.interface.js';
import { IConfig, RestSchema } from '../../libs/config/index.js';
import { fillDTO } from '../../helpers/index.js';
import { UserRdo } from './rdo/user.rdo.js';
import { StatusCodes } from 'http-status-codes';
import { LoginUserRequest } from './login-user-request.type.js';
import { CreateUserDto } from './dto/index.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { IAuthService } from '../auth/index.js';
import { LoggedUserRdo } from './rdo/logged-user.rdo.js';
import { getAuthenticatedUserId } from '../auth/index.js';

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: ILogger,
    @inject(Component.UserService) protected readonly userService: IUserService,
    @inject(Component.Config) protected readonly config: IConfig<RestSchema>,
    @inject(Component.AuthService) private readonly authService: IAuthService,
  ) {
    super(logger);
    this.logger.info('Register routes for UserController…');

    this.addRoute({
      path: '/register',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new AnonymousRouteMiddleware(),
        new ValidateDtoMiddleware(CreateUserDto),
      ],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login,
      middlewares: [new ValidateDtoMiddleware(LoginUserDto)],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Get,
      handler: this.checkStatus,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/logout',
      method: HttpMethod.Post,
      handler: this.logout,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/avatar',
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middlewares: [
        new PrivateRouteMiddleware(),
        new UploadFileMiddleware(this.config.get('UPLOAD_FILE_DIRECTORY')),
      ],
    });
  }

  public async create(
    { body }: CreateUserRequest,
    res: Response,
  ): Promise<void> {
    const existsUser = await this.userService.findByEmail(body.email);

    if (existsUser) {
      throw new HttpError(
        StatusCodes.CONFLICT,
        `User with email «${body.email}» exists.`,
        'UserController'
      );
    }

    const result = await this.userService.create(body, this.config.get('SALT'));
    this.created(res, fillDTO(UserRdo, result));
  }

  public async login(
    { body }: LoginUserRequest,
    res: Response,
  ): Promise<void> {
    const user = await this.authService.verify(body);
    const token = await this.authService.authenticate(user);
    this.ok(res, fillDTO(LoggedUserRdo, { email: user.email, token }));
  }

  public async checkStatus(
    req: Request,
    res: Response,
  ): Promise<void> {
    const user = await this.userService.findById(getAuthenticatedUserId(req));

    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'User no longer exists.', 'UserController');
    }

    this.ok(res, fillDTO(UserRdo, user));
  }

  public async logout(
    _req: Request,
    res: Response,
  ): Promise<void> {
    this.noContent(res);
  }

  public async uploadAvatar(
    req: Request,
    res: Response,
  ): Promise<void> {
    const userId = getAuthenticatedUserId(req);

    const file = req.file;

    if (!file) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Avatar file is required.', 'UserController');
    }

    const user = await this.userService.updateById(userId, {
      photoUrl: `/upload/${file.filename}`,
    });

    if (!user) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `User with id «${userId}» not found.`,
        'UserController',
      );
    }

    this.ok(res, fillDTO(UserRdo, user));
  }
}
