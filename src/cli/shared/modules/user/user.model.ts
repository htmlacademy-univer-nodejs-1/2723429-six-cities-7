import {Schema, Document, model} from 'mongoose';
import {User, UserTypes} from '../../types/index.js';
import {createSHA256} from '../../helpers/index.js';
import { timingSafeEqual } from 'node:crypto';

export interface UserDocument extends User, Document {
  createdAt: Date,
  updatedAt: Date,
  setPassword(password: string, salt: string): void;
  getPassword(): string;
  verifyPassword(password: string, salt: string): boolean;
}

const userSchema = new Schema<UserDocument>({
  name: {type: String, required: true, minlength: [1, 'Min length for firstname is 1'], maxlength: 15},
  email: {type: String, required: true, unique: true, match: [/^([\w-\\.]+@([\w-]+\.)+[\w-]{2,4})?$/, 'Email is incorrect'],},
  photoUrl: {
    type: String,
    default: '/static/default-avatar.svg',
  },
  password: {type: String, required: true, minlength: [6, 'Min length for password is 6']},
  type: {
    type: String,
    enum: UserTypes,
    required: true,
  },
}, {
  timestamps: true,
});

userSchema.method('setPassword', function (this: UserDocument, password: string, salt: string) {
  this.password = createSHA256(password, salt);
});

userSchema.method('getPassword', function (this: UserDocument) {
  return this.password;
});

userSchema.method('verifyPassword', function (this: UserDocument, password: string, salt: string) {
  const expected = Uint8Array.from(Buffer.from(this.password, 'hex'));
  const actual = Uint8Array.from(Buffer.from(createSHA256(password, salt), 'hex'));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
});

export const UserModel = model<UserDocument>('User', userSchema);
