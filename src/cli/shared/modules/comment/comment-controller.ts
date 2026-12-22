import { inject, injectable } from 'inversify';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  BaseController,
  HttpMethod,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
  DocumentExistsMiddleware,
  PrivateRouteMiddleware,
} from '../../libs/rest/index.js';
import { HttpError } from '../../libs/rest/index.js';
import { ILogger } from '../../logger/index.js';
import { Component } from '../../types/index.js';
import { fillDTO } from '../../helpers/index.js';
import { RequestParams } from '../../libs/rest/index.js';
import { IOfferService } from '../offer/index.js';
import { ICommentService } from './comment-service.interface.js';
import { CreateCommentDto, CreateCommentRequestDto } from './dto/create-comment.dto.js';
import { CommentRdo } from './rdo/comment.rdo.js';
import { CreateCommentRequest } from './types/create-comment-request.type.js';
import { getAuthenticatedUserId } from '../auth/index.js';

@injectable()
export class CommentController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: ILogger,
    @inject(Component.CommentService) private readonly commentService: ICommentService,
    @inject(Component.OfferService) private readonly offerService: IOfferService,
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
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(CreateCommentRequestDto),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });
  }

  private static getOfferId(params: RequestParams): string {
    const offerId = params.offerId;

    if (typeof offerId !== 'string') {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Invalid offerId format.', 'CommentController');
    }

    return offerId;
  }

  public async index({ params }: Request<RequestParams>, res: Response): Promise<void> {
    const offerId = CommentController.getOfferId(params);

    const comments = await this.commentService.findByOfferId(offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async create(
    { body, params, tokenPayload }: CreateCommentRequest,
    res: Response
  ): Promise<void> {
    const offerId = CommentController.getOfferId(params);

    const commentDto: CreateCommentDto = {
      ...body,
      offerId,
      userId: getAuthenticatedUserId({ tokenPayload }),
    };
    const comment = await this.commentService.create(commentDto);
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
