import { mkdir } from 'node:fs/promises';
import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { extension } from 'mime-types';
import { nanoid } from 'nanoid';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/index.js';
import { Middleware } from './middleware.interface.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png']);

export class UploadFileMiddleware implements Middleware {
  private readonly upload: ReturnType<typeof multer>;

  constructor(uploadDirectory: string) {
    const storage = multer.diskStorage({
      destination: (_req, _file, callback) => {
        mkdir(uploadDirectory, { recursive: true })
          .then(() => callback(null, uploadDirectory))
          .catch((error: Error) => callback(error, uploadDirectory));
      },
      filename: (_req, file, callback) => {
        const fileExtension = extension(file.mimetype);

        if (!fileExtension) {
          callback(new HttpError(StatusCodes.BAD_REQUEST, 'Unsupported image type.', 'UploadFileMiddleware'), '');
          return;
        }

        callback(null, `${nanoid()}.${fileExtension}`);
      },
    });

    this.upload = multer({
      storage,
      fileFilter: (_req, file, callback) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
          callback(new HttpError(StatusCodes.BAD_REQUEST, 'Avatar must be a JPG or PNG image.', 'UploadFileMiddleware'));
          return;
        }

        callback(null, true);
      },
    });
  }

  public execute(req: Request, res: Response, next: NextFunction): void {
    this.upload.single('avatar')(req, res, (error: unknown) => {
      if (error) {
        next(error);
        return;
      }

      if (!req.file) {
        next(new HttpError(StatusCodes.BAD_REQUEST, 'Avatar file is required.', 'UploadFileMiddleware'));
        return;
      }

      next();
    });
  }
}
