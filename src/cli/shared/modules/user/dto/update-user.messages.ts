export const UpdateUserMessages = {
  name: {
    invalidFormat: 'name must be a string',
    lengthField: 'name must contain from 1 to 15 characters',
  },
  email: {
    invalidFormat: 'email must be a valid address',
  },
  photoUrl: {
    invalidFormat: 'photoUrl must be a valid URL',
    invalidExtension: 'photoUrl must point to a JPG or PNG image',
  },
  password: {
    invalidFormat: 'password must be a string',
    lengthField: 'password must contain from 6 to 12 characters',
  },
} as const;
