import { IsEmail, IsIn, IsString, IsUrl, Length, Matches, ValidateIf } from 'class-validator';
import { UserType, UserTypes } from '../../../types/index.js';
import { CreateUserMessages } from './create-user.messages.js';

export class CreateUserDto {
  @IsString({ message: CreateUserMessages.name.invalidFormat })
  @Length(1, 15, { message: CreateUserMessages.name.lengthField })
  public name: string;

  @IsEmail({}, { message: CreateUserMessages.email.invalidFormat })
  public email: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsUrl({}, { message: CreateUserMessages.photoUrl.invalidFormat })
  @Matches(/\.(jpe?g|png)(?:[?#].*)?$/i, { message: CreateUserMessages.photoUrl.invalidExtension })
  public photoUrl?: string;

  @IsString({ message: CreateUserMessages.password.invalidFormat })
  @Length(6, 12, { message: CreateUserMessages.password.lengthField })
  public password: string;

  @IsIn([...UserTypes], { message: CreateUserMessages.type.invalidFormat })
  public type: UserType;
}
