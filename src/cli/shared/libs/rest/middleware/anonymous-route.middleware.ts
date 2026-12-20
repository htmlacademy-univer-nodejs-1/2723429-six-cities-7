import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/index.js';
import { Middleware } from './middleware.interface.js';

export class AnonymousRouteMiddleware implements Middleware {
  public execute(req: Request, _res: Response, next: NextFunction): void {
    if (req.tokenPayload) {
      next(new HttpError(StatusCodes.FORBIDDEN, 'This route is available to anonymous clients only.', 'AnonymousRouteMiddleware'));
      return;
    }

    next();
  }
}
