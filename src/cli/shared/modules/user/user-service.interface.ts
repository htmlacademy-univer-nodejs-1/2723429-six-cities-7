import {UserDocument} from './user.model.js';
import {UpdateUserDto} from './dto/index.js';
import {CreateUserDto} from './dto/index.js';

export interface IUserService {
  create(dto: CreateUserDto, salt: string): Promise<UserDocument>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findById(userId: string): Promise<UserDocument | null>;
  exists(documentId: string): Promise<boolean>;
  findOrCreate(dto: CreateUserDto, salt: string): Promise<UserDocument>;
  updateById(userId: string, dto: UpdateUserDto): Promise<UserDocument | null>;
}
