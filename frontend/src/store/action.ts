import type { History } from 'history';
import type { AxiosInstance, AxiosError } from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

import type { UserAuth, User, Offer, OfferPreview, Comment, CommentAuth, FavoriteAuth, UserRegister, NewOffer } from '../types/types';
import { ApiRoute, AppRoute, HTTP_METHOD, HttpCode, USER_TYPES } from '../const';
import { Token } from '../utils';
import {
  ApiComment,
  ApiOffer,
  ApiOfferPreview,
  ApiUser,
  mapApiComment,
  mapApiOffer,
  mapApiOfferPreview,
  mapApiUser,
  mapOfferToApi,
} from '../services/api-adapter';

type Extra = {
  api: AxiosInstance;
  history: History;
}

export const Action = {
  FetchOffers: 'offers/fetch',
  FetchOffer: 'offer/fetch',
  PostOffer: 'offer/post-offer',
  EditOffer: 'offer/edit-offer',
  DeleteOffer: 'offer/delete-offer',
  FetchFavoriteOffers: 'offers/fetch-favorite',
  FetchPremiumOffers: 'offers/fetch-premium',
  FetchComments: 'offer/fetch-comments',
  PostComment: 'offer/post-comment',
  PostFavorite: 'offer/post-favorite',
  LoginUser: 'user/login',
  LogoutUser: 'user/logout',
  FetchUserStatus: 'user/fetch-status',
  RegisterUser: 'user/register'
} as const;

export const fetchOffers = createAsyncThunk<OfferPreview[], undefined, { extra: Extra }>(
  Action.FetchOffers,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiOfferPreview[]>(ApiRoute.Offers);

    return data.map(mapApiOfferPreview);
  });

export const fetchFavoriteOffers = createAsyncThunk<OfferPreview[], undefined, { extra: Extra }>(
  Action.FetchFavoriteOffers,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiOfferPreview[]>(ApiRoute.Favorite);

    return data.map(mapApiOfferPreview);
  });

export const fetchOffer = createAsyncThunk<Offer, Offer['id'], { extra: Extra }>(
  Action.FetchOffer,
  async (id, { extra }) => {
    const { api, history } = extra;

    try {
      const { data } = await api.get<ApiOffer>(`${ApiRoute.Offers}/${id}`);

      return mapApiOffer(data);
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NotFound) {
        history.push(AppRoute.NotFound);
      }

      return Promise.reject(error);
    }
  });

export const postOffer = createAsyncThunk<void, NewOffer, { extra: Extra }>(
  Action.PostOffer,
  async (newOffer, { extra }) => {
    const { api, history } = extra;
    const { data } = await api.post<ApiOffer>(ApiRoute.Offers, mapOfferToApi(newOffer));
    history.push(`${AppRoute.Property}/${data.id}`);
  });

export const editOffer = createAsyncThunk<void, Offer, { extra: Extra }>(
  Action.EditOffer,
  async (offer, { extra }) => {
    const { api, history } = extra;
    const { data } = await api.patch<ApiOffer>(`${ApiRoute.Offers}/${offer.id}`, mapOfferToApi(offer));
    history.push(`${AppRoute.Property}/${data.id}`);
  });

export const deleteOffer = createAsyncThunk<void, string, { extra: Extra }>(
  Action.DeleteOffer,
  async (id, { extra }) => {
    const { api, history } = extra;
    await api.delete(`${ApiRoute.Offers}/${id}`);
    history.push(AppRoute.Root);
  });

export const fetchPremiumOffers = createAsyncThunk<OfferPreview[], string, { extra: Extra }>(
  Action.FetchPremiumOffers,
  async (cityName, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiOfferPreview[]>(`${ApiRoute.Premium}/${encodeURIComponent(cityName)}`);

    return data.map(mapApiOfferPreview);
  });

export const fetchComments = createAsyncThunk<Comment[], Offer['id'], { extra: Extra }>(
  Action.FetchComments,
  async (id, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiComment[]>(`${ApiRoute.Comments}/${id}/comments`);

    return data.map((comment) => mapApiComment(comment));
  });

export const fetchUserStatus = createAsyncThunk<User, undefined, { extra: Extra }>(
  Action.FetchUserStatus,
  async (_, { extra, dispatch }) => {
    const { api } = extra;

    try {
      if (!Token.get()) {
        throw new Error('No authorization token is available');
      }

      const { data } = await api.get<ApiUser>(ApiRoute.Login);
      dispatch(fetchFavoriteOffers());

      return mapApiUser(data);
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NoAuth) {
        Token.drop();
      }

      return Promise.reject(error);
    }
  });

export const loginUser = createAsyncThunk<User, UserAuth, { extra: Extra }>(
  Action.LoginUser,
  async ({ email, password }, { extra, dispatch }) => {
    const { api, history } = extra;
    const { data } = await api.post<{ email: string; token: string }>(ApiRoute.Login, { email, password });
    const { token } = data;

    Token.save(token);

    let userData: ApiUser;
    try {
      const response = await api.get<ApiUser>(ApiRoute.Login);
      userData = response.data;
    } catch (error) {
      Token.drop();
      throw error;
    }

    dispatch(fetchFavoriteOffers());
    history.push(AppRoute.Root);

    return mapApiUser(userData);
  });

export const logoutUser = createAsyncThunk<void, undefined, { extra: Extra }>(
  Action.LogoutUser,
  async (_, { extra }) => {
    const { api } = extra;
    await api.post(ApiRoute.Logout);

    Token.drop();
  });

export const registerUser = createAsyncThunk<void, UserRegister, { extra: Extra }>(
  Action.RegisterUser,
  async ({ email, password, name, isPro }, { extra }) => {
    const { api, history } = extra;
    await api.post(ApiRoute.Register, {
      email,
      password,
      name,
      type: isPro ? USER_TYPES.Pro : USER_TYPES.Common,
    });
    history.push(AppRoute.Login);
  });


export const postComment = createAsyncThunk<Comment[], CommentAuth, { extra: Extra }>(
  Action.PostComment,
  async ({ id, comment, rating }, { extra }) => {
    const { api } = extra;
    await api.post<ApiComment>(`${ApiRoute.Comments}/${id}/comments`, { text: comment, rating });
    const { data } = await api.get<ApiComment[]>(`${ApiRoute.Comments}/${id}/comments`);

    return data.map((item) => mapApiComment(item));
  });

export const postFavorite = createAsyncThunk<OfferPreview, FavoriteAuth, { extra: Extra }>(
  Action.PostFavorite,
  async ({ id, status }, { extra }) => {
    const { api, history } = extra;

    try {
      await api.request({
        method: status ? HTTP_METHOD.Post : HTTP_METHOD.Delete,
        url: `${ApiRoute.Offers}/${id}/favorite`,
      });
      const { data } = await api.get<ApiOfferPreview>(`${ApiRoute.Offers}/${id}`);

      return mapApiOfferPreview(data);
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NoAuth) {
        history.push(AppRoute.Login);
      }

      return Promise.reject(error);
    }
  });

