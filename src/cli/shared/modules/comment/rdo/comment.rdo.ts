import { Expose } from 'class-transformer';

export class CommentRdo {
  @Expose()
  public id: string;

  @Expose()
  public text: string;

  @Expose({ name: 'date' })
  public publicationDate: Date;

  @Expose()
  public rating: number;

  @Expose({ name: 'userId' })
  public author: string;
}
