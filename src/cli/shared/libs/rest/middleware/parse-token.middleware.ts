import { NextFunction, Request, Response } from 'express';
import { jwtVerify } from 'jose';
import { StatusCodes } from 'http-status-codes';
import { createSecretKey } from 'node:crypto';
import { HttpError } from '../errors/index.js';
import { Middleware } from './middleware.interface.js';
import { JWT_ALGORITHM } from '../../../modules/auth/auth.constant.js';
import { TokenPayload } from '../../../modules/auth/index.js';

export class ParseTokenMiddleware implements Middleware {
  constructor(private readonly jwtSecret: string) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const authorization = req.headers.authorization;

    if (!authorization) {
      next();
      return;
    }

    const [scheme, token, ...extra] = authorization.trim().split(/\s+/);

    if (scheme !== 'Bearer' || !token || extra.length > 0) {
      next(new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid authorization header.', 'ParseTokenMiddleware'));
      return;
    }

    try {
      const { payload } = await jwtVerify(
        token,
        createSecretKey(this.jwtSecret, 'utf-8'),
        { algorithms: [JWT_ALGORITHM] },
      );

      if (!isTokenPayload(payload)) {
        throw new Error('Invalid JWT payload.');
      }

      req.tokenPayload = payload;
    } catch {
      next(new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid or expired token.', 'ParseTokenMiddleware'));
      return;
    }

    next();
  }
}

function isTokenPayload(payload: unknown): payload is TokenPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'id' in payload &&
    typeof payload.id === 'string' &&
    'email' in payload &&
    typeof payload.email === 'string' &&
    'name' in payload &&
    typeof payload.name === 'string'
  );
}
