export const CreateOfferMessages = {
  name: {
    invalidFormat: 'name must be a string',
    minLength: 'minimum name length is 10',
    maxLength: 'maximum name length is 100',
  },
  description: {
    invalidFormat: 'description must be a string',
    minLength: 'minimum description length is 20',
    maxLength: 'maximum description length is 1024',
  },
  date: {
    invalidFormat: 'date must be a valid ISO date',
  },
  city: {
    invalidFormat: 'city must be one of the supported cities',
  },
  preimage: {
    invalidFormat: 'preimage must be a valid URL',
  },
  images: {
    invalidFormat: 'images must be an array of valid URLs',
    minSize: 'images must contain exactly 6 URLs',
    maxSize: 'images must contain exactly 6 URLs',
  },
  isPremium: {
    invalidFormat: 'isPremium must be a boolean',
  },
  isFavorite: {
    invalidFormat: 'isFavorite must be a boolean',
  },
  rating: {
    invalidFormat: 'rating must be a number with at most one decimal place',
    min: 'minimum rating is 1',
    max: 'maximum rating is 5',
  },
  houseType: {
    invalidFormat: 'houseType must be one of the supported housing types',
  },
  roomsCount: {
    invalidFormat: 'roomsCount must be an integer',
    min: 'minimum roomsCount is 1',
    max: 'maximum roomsCount is 8',
  },
  guestsCount: {
    invalidFormat: 'guestsCount must be an integer',
    min: 'minimum guestsCount is 1',
    max: 'maximum guestsCount is 10',
  },
  price: {
    invalidFormat: 'price must be an integer',
    min: 'minimum price is 100',
    max: 'maximum price is 100000',
  },
  conveniences: {
    invalidFormat: 'conveniences must be an array',
    minSize: 'at least one convenience is required',
    invalidValue: 'conveniences must contain only supported values',
  },
  author: {
    invalidId: 'author must be a valid user ID',
  },
  location: {
    invalidFormat: 'location must be an object',
    required: 'location is required',
    invalidValue: 'location coordinates are invalid',
  },
} as const;
