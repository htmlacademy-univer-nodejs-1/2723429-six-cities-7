import { Request } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../../libs/rest/errors/index.js';

export function getAuthenticatedUserId(req: Pick<Request, 'tokenPayload'>): string {
  if (!req.tokenPayload) {
    throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized.', 'Authentication');
  }

  return req.tokenPayload.id;
}
