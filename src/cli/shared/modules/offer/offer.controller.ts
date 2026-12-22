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
import { ILogger } from '../../logger/index.js';
import { Component } from '../../types/index.js';
import { IOfferService } from './offer-service.interface.js';
import { fillDTO } from '../../helpers/index.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import { OfferPreviewRdo } from './rdo/offer-preview.rdo.js';
import { CreateOfferRequest } from './create-offer-request.type.js';
import { UpdateOfferRequest } from './update-offer-request.type.js';
import { HttpError } from '../../libs/rest/errors/index.js';
import { isCity } from '../../types/index.js';
import { CreateOfferDto } from './dto/index.js';
import { UpdateOfferDto } from './dto/index.js';
import { RequestParams } from '../../libs/rest/index.js';
import { ParamOfferId } from './type/param-offerid.type.js';
import { getAuthenticatedUserId } from '../auth/auth.helper.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: ILogger,
    @inject(Component.OfferService) private readonly offerService: IOfferService,
  ) {
    super(logger);
    this.logger.info('Register routes for OfferController…');

    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/favorites',
      method: HttpMethod.Get,
      handler: this.getFavorites,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateDtoMiddleware(CreateOfferDto),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });

    this.addRoute({ path: '/premium/:city', method: HttpMethod.Get, handler: this.getPremium });
    this.addRoute({
      path: '/:offerId/favorite',
      method: HttpMethod.Post,
      handler: this.addToFavorites,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });
    this.addRoute({
      path: '/:offerId/favorite',
      method: HttpMethod.Delete,
      handler: this.removeFromFavorites,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'offerId', 'Offer'),
      ],
    });
  }

  private static getOfferId(params: ParamOfferId): string {
    const offerId = params.offerId;

    if (typeof offerId !== 'string') {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Invalid offerId format.', 'OfferController');
    }

    return offerId;
  }

  public async index(req: Request, res: Response): Promise<void> {
    const rawLimit = req.query.limit;
    const limit = rawLimit === undefined ? undefined : Number(rawLimit);

    if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Invalid offer limit.', 'OfferController');
    }

    const offers = await this.offerService.findMany(limit, req.tokenPayload?.id);
    this.ok(res, fillDTO(OfferPreviewRdo, offers));
  }

  public async create({ body, tokenPayload }: CreateOfferRequest, res: Response): Promise<void> {
    const authorId = getAuthenticatedUserId({ tokenPayload });
    const offer = await this.offerService.create(body, authorId);
    this.created(res, fillDTO(OfferRdo, offer));
  }

  public async show(req: Request<ParamOfferId>, res: Response): Promise<void> {
    const offerId = OfferController.getOfferId(req.params);

    const offer = await this.offerService.findById(offerId, req.tokenPayload?.id);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id «${offerId}» not found.`,
        'OfferController',
      );
    }

    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public async update({ body, params, tokenPayload }: UpdateOfferRequest, res: Response): Promise<void> {
    const offerId = OfferController.getOfferId(params);
    const userId = getAuthenticatedUserId({ tokenPayload });

    if (!await this.offerService.isOwnedBy(offerId, userId)) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'You can only update your own offers.', 'OfferController');
    }

    const offer = await this.offerService.updateById(offerId, body);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id «${offerId}» not found.`,
        'OfferController'
      );
    }

    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public async delete({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offerId = OfferController.getOfferId(params);
    const userId = getAuthenticatedUserId({ tokenPayload });

    if (!await this.offerService.isOwnedBy(offerId, userId)) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'You can only delete your own offers.', 'OfferController');
    }

    const offer = await this.offerService.deleteById(offerId);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id «${offerId}» not found.`,
        'OfferController'
      );
    }

    this.noContent(res);
  }

  public async getPremium(req: Request<RequestParams>, res: Response): Promise<void> {
    const cityParam = req.params.city;

    if (typeof cityParam !== 'string') {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Invalid city format.', 'OfferController');
    }

    let city;
    try {
      city = isCity(cityParam);
    } catch (error) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        `City «${cityParam}» is not supported.`,
        'OfferController'
      );
    }

    const offers = await this.offerService.findPremiumByCity(city, req.tokenPayload?.id);
    this.ok(res, fillDTO(OfferPreviewRdo, offers));
  }

  public async getFavorites(req: Request, res: Response): Promise<void> {
    const offers = await this.offerService.findFavorites(getAuthenticatedUserId(req));
    this.ok(res, fillDTO(OfferPreviewRdo, offers));
  }

  public async addToFavorites({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offerId = OfferController.getOfferId(params);
    const offer = await this.offerService.setFavorite(offerId, getAuthenticatedUserId({ tokenPayload }), true);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id «${offerId}» not found.`,
        'OfferController'
      );
    }

    this.noContent(res);
  }

  public async removeFromFavorites({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offerId = OfferController.getOfferId(params);
    const offer = await this.offerService.setFavorite(offerId, getAuthenticatedUserId({ tokenPayload }), false);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id «${offerId}» not found.`,
        'OfferController'
      );
    }

    this.noContent(res);
  }
}
