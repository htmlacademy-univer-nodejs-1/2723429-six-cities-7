import { Request } from 'express';
import { RequestBody } from '../../libs/rest/index.js';
import { UpdateOfferDto } from './dto/index.js';
import { ParamOfferId } from './type/param-offerid.type.js';

export type UpdateOfferRequest = Request<ParamOfferId, RequestBody, UpdateOfferDto>;
