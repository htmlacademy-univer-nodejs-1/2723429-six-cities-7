import { City, HouseType, Convenience } from '../../../types/index.js';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsObject,
  IsNumber,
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
import { UpdateOfferMessages } from './update-offer.messages.js';

export class UpdateOfferDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString({ message: UpdateOfferMessages.name.invalidFormat })
  @MinLength(10, { message: UpdateOfferMessages.name.minLength })
  @MaxLength(100, { message: UpdateOfferMessages.name.maxLength })
  public name?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString({ message: UpdateOfferMessages.description.invalidFormat })
  @MinLength(20, { message: UpdateOfferMessages.description.minLength })
  @MaxLength(1024, { message: UpdateOfferMessages.description.maxLength })
  public description?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsDateString({}, { message: UpdateOfferMessages.date.invalidFormat })
  public date?: Date;

  @ValidateIf((_object, value) => value !== undefined)
  @IsIn([...Cities], { message: UpdateOfferMessages.city.invalidFormat })
  public city?: City;

  @ValidateIf((_object, value) => value !== undefined)
  @IsUrl({}, { message: UpdateOfferMessages.preimage.invalidFormat })
  public preimage?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray({ message: UpdateOfferMessages.images.invalidFormat })
  @ArrayMinSize(6, { message: UpdateOfferMessages.images.minSize })
  @ArrayMaxSize(6, { message: UpdateOfferMessages.images.maxSize })
  @IsUrl({}, { each: true, message: UpdateOfferMessages.images.invalidFormat })
  public images?: string[];

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean({ message: UpdateOfferMessages.isPremium.invalidFormat })
  public isPremium?: boolean;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean({ message: UpdateOfferMessages.isFavorite.invalidFormat })
  public isFavorite?: boolean;

  @ValidateIf((_object, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 1 }, { message: UpdateOfferMessages.rating.invalidFormat })
  @Min(1, { message: UpdateOfferMessages.rating.min })
  @Max(5, { message: UpdateOfferMessages.rating.max })
  public rating?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsIn([...HouseTypes], { message: UpdateOfferMessages.houseType.invalidFormat })
  public houseType?: HouseType;

  @ValidateIf((_object, value) => value !== undefined)
  @IsInt({ message: UpdateOfferMessages.roomsCount.invalidFormat })
  @Min(1, { message: UpdateOfferMessages.roomsCount.min })
  @Max(8, { message: UpdateOfferMessages.roomsCount.max })
  public roomsCount?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsInt({ message: UpdateOfferMessages.guestsCount.invalidFormat })
  @Min(1, { message: UpdateOfferMessages.guestsCount.min })
  @Max(10, { message: UpdateOfferMessages.guestsCount.max })
  public guestsCount?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsInt({ message: UpdateOfferMessages.price.invalidFormat })
  @Min(100, { message: UpdateOfferMessages.price.min })
  @Max(100000, { message: UpdateOfferMessages.price.max })
  public price?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray({ message: UpdateOfferMessages.conveniences.invalidFormat })
  @ArrayMinSize(1, { message: UpdateOfferMessages.conveniences.minSize })
  @IsIn([...Conveniences], { each: true, message: UpdateOfferMessages.conveniences.invalidValue })
  public conveniences?: Convenience[];

  @ValidateIf((_object, value) => value !== undefined)
  @ValidateNested({ message: UpdateOfferMessages.location.invalidValue })
  @Type(() => LocationDto)
  @IsObject({ message: UpdateOfferMessages.location.invalidFormat })
  public location?: LocationDto;
}
