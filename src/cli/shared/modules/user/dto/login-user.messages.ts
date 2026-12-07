export const CreateLoginUserMessage = {
  email: {
    invalidFormat: 'email must be a valid address',
  },
  password: {
    invalidFormat: 'password is required',
    lengthField: 'password must contain from 6 to 12 characters',
  },
} as const;
