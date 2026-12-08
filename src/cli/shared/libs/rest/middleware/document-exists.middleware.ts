import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { DocumentExists } from '../../../types/index.js';
import { HttpError } from '../errors/index.js';
import { Middleware } from './middleware.interface.js';

export class DocumentExistsMiddleware implements Middleware {
  constructor(
    private readonly service: DocumentExists,
    private readonly idParameter: string,
    private readonly entityName: string,
    private readonly source: 'params' | 'body' = 'params',
    private readonly statusCode: number = StatusCodes.NOT_FOUND,
  ) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const requestData = this.source === 'params' ? req.params : req.body;
    const documentId = requestData[this.idParameter];

    if (typeof documentId !== 'string' || !await this.service.exists(documentId)) {
      throw new HttpError(
        this.statusCode,
        `${this.entityName} with id «${documentId}» not found.`,
        'DocumentExistsMiddleware',
      );
    }

    next();
  }
}
