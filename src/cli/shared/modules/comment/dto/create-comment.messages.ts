export const CreateCommentMessages = {
  text: {
    invalidFormat: 'text must be a string',
    minLength: 'minimum comment text length is 5',
    maxLength: 'maximum comment text length is 1024',
  },
  rating: {
    invalidFormat: 'rating must be an integer',
    min: 'minimum rating is 1',
    max: 'maximum rating is 5',
  },
  userId: {
    invalidId: 'userId must be a valid user ID',
  },
} as const;
