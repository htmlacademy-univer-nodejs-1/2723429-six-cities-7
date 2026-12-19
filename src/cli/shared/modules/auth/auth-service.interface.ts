import { LoginUserDto } from '../user/dto/login-user.dto.js';
import { UserDocument } from '../user/index.js';

export interface IAuthService {
  authenticate(user: UserDocument): Promise<string>;
  verify(credentials: LoginUserDto): Promise<UserDocument>;
}
