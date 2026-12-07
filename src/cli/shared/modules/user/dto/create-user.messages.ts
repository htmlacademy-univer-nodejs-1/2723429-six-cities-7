export const CreateUserMessages = {
  name: {
    invalidFormat: 'name is required',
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
    invalidFormat: 'password is required',
    lengthField: 'password must contain from 6 to 12 characters',
  },
  type: {
    invalidFormat: 'type must be common or pro',
  },
} as const;
