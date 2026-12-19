import { CreateOfferDto } from './dto/index.js';
import { OfferDocument } from './offer.model.js';
import {UpdateOfferDto} from './dto/index.js';
import {City} from '../../types/index.js';

export interface IOfferService {
  create(dto: CreateOfferDto, userId: string): Promise<OfferDocument>;
  findById(id: string, userId?: string): Promise<OfferDocument | null>;
  findMany(count?: number, userId?: string): Promise<OfferDocument[]>;
  findFavorites(userId: string): Promise<OfferDocument[]>;
  deleteById(offerId: string): Promise<OfferDocument | null>;
  updateById(offerId: string, dto: UpdateOfferDto): Promise<OfferDocument | null>;
  setFavorite(offerId: string, userId: string, isFavorite: boolean): Promise<OfferDocument | null>;
  isOwnedBy(offerId: string, userId: string): Promise<boolean>;
  findPremiumByCity(city: City, userId?: string): Promise<OfferDocument[]>;
  incCommentCount(offerId: string): Promise<OfferDocument | null>;
  exists(documentId: string): Promise<boolean>;
  recalculateRating(offerId: string): Promise<OfferDocument | null>;
}
