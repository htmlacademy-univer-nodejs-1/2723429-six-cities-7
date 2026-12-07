import { IsNumber } from 'class-validator';
import { LocationMessages } from './location.messages.js';

export class LocationDto {
  @IsNumber({}, { message: LocationMessages.latitude.invalidFormat })
  public latitude: number;

  @IsNumber({}, { message: LocationMessages.longitude.invalidFormat })
  public longitude: number;
}
