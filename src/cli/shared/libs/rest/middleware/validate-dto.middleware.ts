import { NextFunction, Request, Response } from 'express';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';

function getValidationMessages(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => [
    ...Object.values(error.constraints ?? {}),
    ...getValidationMessages(error.children ?? []),
  ]);
}

export class ValidateDtoMiddleware implements Middleware {
  constructor(private readonly dto: ClassConstructor<object>) {}

  public async execute({ body }: Request, res: Response, next: NextFunction): Promise<void> {
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      res.status(StatusCodes.BAD_REQUEST).json({ error: ['Request body must be an object.'] });
      return;
    }

    if (Object.keys(body).length === 0) {
      res.status(StatusCodes.BAD_REQUEST).json({ error: ['Request body must not be empty.'] });
      return;
    }

    const dtoInstance = plainToInstance(this.dto, body);
    const errors = await validate(dtoInstance, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    if (errors.length > 0) {
      res.status(StatusCodes.BAD_REQUEST).json({ error: getValidationMessages(errors) });
      return;
    }

    next();
  }
}
