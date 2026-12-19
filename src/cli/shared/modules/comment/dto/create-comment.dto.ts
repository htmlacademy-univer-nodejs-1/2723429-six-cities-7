import { IsInt, IsMongoId, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CreateCommentMessages } from './create-comment.messages.js';

export class CreateCommentRequestDto {
  @IsString({ message: CreateCommentMessages.text.invalidFormat })
  @MinLength(5, { message: CreateCommentMessages.text.minLength })
  @MaxLength(1024, { message: CreateCommentMessages.text.maxLength })
  public text: string;

  @IsInt({ message: CreateCommentMessages.rating.invalidFormat })
  @Min(1, { message: CreateCommentMessages.rating.min })
  @Max(5, { message: CreateCommentMessages.rating.max })
  public rating: number;

}

export class CreateCommentDto extends CreateCommentRequestDto {
  @IsMongoId()
  public offerId: string;

  @IsMongoId()
  public userId: string;
}
