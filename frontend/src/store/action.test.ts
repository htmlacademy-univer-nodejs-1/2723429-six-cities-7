import MockAdapter from 'axios-mock-adapter';
import { configureStore } from '@reduxjs/toolkit';
import { createMemoryHistory } from 'history';

import { createAPI } from '../api';
import { rootReducer } from './root-reducer';
import {
  fetchOffers,
  loginUser,
  postComment,
  postOffer,
  registerUser,
} from './action';
import { Token } from '../utils';
import type { NewOffer } from '../types/types';

const userResponse = {
  id: 'user-id',
  name: 'Test User',
  email: 'test@example.com',
  photoUrl: '/static/default-avatar.svg',
  type: 'common',
};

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

const setupStore = (api: ReturnType<typeof createAPI>, history = createMemoryHistory()) => (
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
      thunk: {
        extraArgument: { api, history },
      },
    }),
  })
);

describe('backend API actions', () => {
  let api: ReturnType<typeof createAPI>;
  let mock: MockAdapter;

  beforeEach(() => {
    api = createAPI();
    mock = new MockAdapter(api);
    Token.drop();
  });

  afterEach(() => {
    mock.restore();
    Token.drop();
  });

  it('loads offers from the backend and adapts their fields', async () => {
    mock.onGet('/offers').reply(200, [{
      id: 'offer-id',
      name: 'Comfortable apartment',
      price: 250,
      houseType: 'apartment',
      isFavorite: false,
      city: 'Paris',
      location: { latitude: 48.85, longitude: 2.35 },
      preimage: 'https://example.com/preview.jpg',
      isPremium: false,
      rating: 4,
      commentsCount: 0,
    }]);

    const store = setupStore(api);
    await store.dispatch(fetchOffers()).unwrap();

    expect(store.getState().SITE_DATA.offers[0]).toMatchObject({
      id: 'offer-id',
      title: 'Comfortable apartment',
      city: { name: 'Paris' },
    });
  });

  it('registers using the backend user type field', async () => {
    mock.onPost('/users/register').reply(201, userResponse);
    const history = createMemoryHistory();
    const store = setupStore(api, history);

    await store.dispatch(registerUser({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password',
      isPro: true,
    })).unwrap();

    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password',
      type: 'pro',
    });
    expect(history.location.pathname).toBe('/login');
  });

  it('logs in, checks the token, and loads the authenticated user', async () => {
    mock.onPost('/users/login').reply(200, { email: userResponse.email, token: 'test-token' });
    mock.onGet('/users/login').reply(200, userResponse);
    mock.onGet('/offers/favorites').reply(200, []);
    const history = createMemoryHistory();
    const store = setupStore(api, history);

    await store.dispatch(loginUser({
      email: userResponse.email,
      password: 'password',
    })).unwrap();

    const statusRequest = mock.history.get.find((request) => request.url === '/users/login');
    expect(statusRequest?.headers?.Authorization).toBe('Bearer test-token');
    expect(store.getState().USER_PROCESS.user).toMatchObject({ id: 'user-id' });
    expect(history.location.pathname).toBe('/');
  });

  it('posts offers and comments using backend request fields and routes', async () => {
    mock.onPost('/offers').reply(201, { id: 'offer-id' });
    mock.onPost('/offers/offer-id/comments').reply(201, {
      id: 'comment-id',
      text: 'A pleasant stay.',
      publicationDate: '2025-01-01T00:00:00.000Z',
      rating: 5,
      author: 'user-id',
    });
    mock.onGet('/offers/offer-id/comments').reply(200, [{
      id: 'comment-id',
      text: 'A pleasant stay.',
      publicationDate: '2025-01-01T00:00:00.000Z',
      rating: 5,
      author: 'user-id',
    }]);

    const history = createMemoryHistory();
    const store = setupStore(api, history);
    await store.dispatch(postOffer(newOffer)).unwrap();
    const comments = await store.dispatch(postComment({
      id: 'offer-id',
      comment: 'A pleasant stay.',
      rating: 5,
    })).unwrap();

    expect(JSON.parse(mock.history.post.find((request) => request.url === '/offers')?.data)).toMatchObject({
      name: newOffer.title,
      city: 'Paris',
      houseType: 'apartment',
      roomsCount: 2,
      guestsCount: 4,
      conveniences: ['Breakfast'],
      images: newOffer.images,
    });
    expect(JSON.parse(mock.history.post.find((request) => request.url === '/offers/offer-id/comments')?.data))
      .toEqual({ text: 'A pleasant stay.', rating: 5 });
    expect(comments[0].comment).toBe('A pleasant stay.');
    expect(history.location.pathname).toBe('/offer/offer-id');
  });
});
