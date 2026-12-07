import { IsEmail, IsString, IsUrl, Length, Matches, ValidateIf } from 'class-validator';
import { UpdateUserMessages } from './update-user.messages.js';

export class UpdateUserDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString({ message: UpdateUserMessages.name.invalidFormat })
  @Length(1, 15, { message: UpdateUserMessages.name.lengthField })
  public name?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEmail({}, { message: UpdateUserMessages.email.invalidFormat })
  public email?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsUrl({}, { message: UpdateUserMessages.photoUrl.invalidFormat })
  @Matches(/\.(jpe?g|png)(?:[?#].*)?$/i, { message: UpdateUserMessages.photoUrl.invalidExtension })
  public photoUrl?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString({ message: UpdateUserMessages.password.invalidFormat })
  @Length(6, 12, { message: UpdateUserMessages.password.lengthField })
  public password?: string;
}
