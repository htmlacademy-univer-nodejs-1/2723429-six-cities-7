import { inject, injectable } from 'inversify';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  BaseController,
  HttpMethod,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
  DocumentExistsMiddleware,
} from '../../libs/rest/index.js';
import { HttpError } from '../../libs/rest/errors/index.js';
import { ILogger } from '../../logger/index.js';
import { Component } from '../../types/index.js';
import { fillDTO } from '../../helpers/index.js';
import { RequestParams } from '../../libs/rest/index.js';
import { IOfferService } from '../offer/index.js';
import { ICommentService } from './comment-service.interface.js';
import { CreateCommentRequestDto } from './dto/create-comment.dto.js';
import { CommentRdo } from './rdo/comment.rdo.js';
import { IUserService } from '../user/index.js';
import { CreateCommentRequest } from './types/create-comment-request.type.js';

@injectable()
export class CommentController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: ILogger,
    @inject(Component.CommentService) private readonly commentService: ICommentService,
    @inject(Component.OfferService) private readonly offerService: IOfferService,
    @inject(Component.UserService) private readonly userService: IUserService,
  ) {
    super(logger);
    this.logger.info('Register routes for CommentController…');

    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.index,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(CreateCommentRequestDto),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
        new DocumentExistsMiddleware(this.userService, 'userId', 'User', 'body', StatusCodes.BAD_REQUEST),
      ],
    });
  }

  private getOfferId(params: RequestParams): string {
    const offerId = params.offerId;

    if (typeof offerId !== 'string') {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Invalid offerId format.', 'CommentController');
    }

    return offerId;
  }

  public async index({ params }: Request<RequestParams>, res: Response): Promise<void> {
    const offerId = this.getOfferId(params);

    const comments = await this.commentService.findByOfferId(offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async create(
    { body, params }: CreateCommentRequest,
    res: Response
  ): Promise<void> {
    const offerId = this.getOfferId(params);

    const comment = await this.commentService.create({
      ...body,
      offerId,
    });
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
