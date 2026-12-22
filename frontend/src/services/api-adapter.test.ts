import {
  mapApiComment,
  mapApiOffer,
  mapApiOfferPreview,
  mapOfferToApi,
} from './api-adapter';
import type { ApiOffer, ApiOfferPreview } from './api-adapter';
import type { NewOffer } from '../types/types';

const preview: ApiOfferPreview = {
  id: 'offer-id',
  name: 'Comfortable apartment',
  price: 250,
  houseType: 'apartment',
  isFavorite: false,
  city: 'Paris',
  location: { latitude: 48.85, longitude: 2.35 },
  preimage: 'https://example.com/preview.jpg',
  isPremium: true,
  rating: 4.5,
  commentsCount: 2,
};

describe('API adapters', () => {
  it('maps preview response fields and city coordinates to the UI model', () => {
    expect(mapApiOfferPreview(preview)).toMatchObject({
      id: 'offer-id',
      title: 'Comfortable apartment',
      previewImage: 'https://example.com/preview.jpg',
      type: 'apartment',
      city: { name: 'Paris' },
      location: { latitude: 48.85, longitude: 2.35 },
    });
    expect(mapApiOfferPreview({ ...preview, preimage: 'preimg/image-5' }).previewImage)
      .toBe('img/apartment-01.jpg');
  });

  it('maps full offer and comment responses without losing backend identifiers', () => {
    const offer: ApiOffer = {
      ...preview,
      description: 'A comfortable place to stay for your next trip.',
      images: Array.from({ length: 6 }, (_, index) => `https://example.com/${index}.jpg`),
      roomsCount: 2,
      guestsCount: 4,
      conveniences: ['Breakfast'],
      author: 'author-id',
      location: { latitude: 48.85, longitude: 2.35 },
    };

    expect(mapApiOffer(offer)).toMatchObject({
      title: 'Comfortable apartment',
      bedrooms: 2,
      maxAdults: 4,
      goods: ['Breakfast'],
      authorId: 'author-id',
      location: { latitude: 48.85, longitude: 2.35 },
    });
    expect(mapApiComment({
      id: 'comment-id',
      text: 'A pleasant stay.',
      publicationDate: '2025-01-01T00:00:00.000Z',
      rating: 5,
      author: 'author-id',
    })).toMatchObject({
      id: 'comment-id',
      comment: 'A pleasant stay.',
      date: '2025-01-01T00:00:00.000Z',
      user: { id: 'author-id' },
    });
  });

  it('serializes a new offer using backend field names', () => {
    const newOffer: NewOffer = {
      title: 'Comfortable apartment',
      description: 'A comfortable place to stay for your next trip.',
      city: { name: 'Paris', location: { latitude: 48.85661, longitude: 2.351499 } },
      previewImage: 'https://example.com/preview.jpg',
      images: Array.from({ length: 6 }, (_, index) => `https://example.com/${index}.jpg`),
      isPremium: false,
      type: 'apartment',
      bedrooms: 2,
      maxAdults: 4,
      price: 250,
      goods: ['Breakfast'],
      location: { latitude: 48.85, longitude: 2.35 },
    };

    expect(mapOfferToApi(newOffer)).toEqual({
      name: newOffer.title,
      description: newOffer.description,
      city: 'Paris',
      preimage: newOffer.previewImage,
      images: newOffer.images,
      isPremium: false,
      houseType: 'apartment',
      roomsCount: 2,
      guestsCount: 4,
      price: 250,
      conveniences: ['Breakfast'],
      location: newOffer.location,
    });
  });
});
