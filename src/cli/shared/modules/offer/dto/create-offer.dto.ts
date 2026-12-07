import { City, HouseType, Convenience } from '../../../types/index.js';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsDefined,
  IsIn,
  IsInt,
  IsMongoId,
  IsNumber,
  IsObject,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Cities, Conveniences, HouseTypes } from '../../../types/index.js';
import { LocationDto } from './location.dto.js';
import { CreateOfferMessages } from './create-offer.messages.js';

export class CreateOfferDto {
  @IsString({ message: CreateOfferMessages.name.invalidFormat })
  @MinLength(10, { message: CreateOfferMessages.name.minLength })
  @MaxLength(100, { message: CreateOfferMessages.name.maxLength })
  public name: string;

  @IsString({ message: CreateOfferMessages.description.invalidFormat })
  @MinLength(20, { message: CreateOfferMessages.description.minLength })
  @MaxLength(1024, { message: CreateOfferMessages.description.maxLength })
  public description: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsDateString({}, { message: CreateOfferMessages.date.invalidFormat })
  public date?: Date;

  @IsIn([...Cities], { message: CreateOfferMessages.city.invalidFormat })
  public city: City;

  @IsUrl({}, { message: CreateOfferMessages.preimage.invalidFormat })
  public preimage: string;

  @IsArray({ message: CreateOfferMessages.images.invalidFormat })
  @ArrayMinSize(6, { message: CreateOfferMessages.images.minSize })
  @ArrayMaxSize(6, { message: CreateOfferMessages.images.maxSize })
  @IsUrl({}, { each: true, message: CreateOfferMessages.images.invalidFormat })
  public images: string[];

  @IsBoolean({ message: CreateOfferMessages.isPremium.invalidFormat })
  public isPremium: boolean;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean({ message: CreateOfferMessages.isFavorite.invalidFormat })
  public isFavorite?: boolean;

  @ValidateIf((_object, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 1 }, { message: CreateOfferMessages.rating.invalidFormat })
  @Min(1, { message: CreateOfferMessages.rating.min })
  @Max(5, { message: CreateOfferMessages.rating.max })
  public rating?: number;

  @IsIn([...HouseTypes], { message: CreateOfferMessages.houseType.invalidFormat })
  public houseType: HouseType;

  @IsInt({ message: CreateOfferMessages.roomsCount.invalidFormat })
  @Min(1, { message: CreateOfferMessages.roomsCount.min })
  @Max(8, { message: CreateOfferMessages.roomsCount.max })
  public roomsCount: number;

  @IsInt({ message: CreateOfferMessages.guestsCount.invalidFormat })
  @Min(1, { message: CreateOfferMessages.guestsCount.min })
  @Max(10, { message: CreateOfferMessages.guestsCount.max })
  public guestsCount: number;

  @IsInt({ message: CreateOfferMessages.price.invalidFormat })
  @Min(100, { message: CreateOfferMessages.price.min })
  @Max(100000, { message: CreateOfferMessages.price.max })
  public price: number;

  @IsArray({ message: CreateOfferMessages.conveniences.invalidFormat })
  @ArrayMinSize(1, { message: CreateOfferMessages.conveniences.minSize })
  @IsIn([...Conveniences], { each: true, message: CreateOfferMessages.conveniences.invalidValue })
  public conveniences: Convenience[];

  @IsMongoId({ message: CreateOfferMessages.author.invalidId })
  public author: string;

  @ValidateNested({ message: CreateOfferMessages.location.invalidValue })
  @Type(() => LocationDto)
  @IsObject({ message: CreateOfferMessages.location.invalidFormat })
  @IsDefined({ message: CreateOfferMessages.location.required })
  public location: LocationDto;
}
