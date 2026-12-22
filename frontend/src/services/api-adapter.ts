import { BACKEND_URL } from '../api';
import { CITIES, CityLocation, USER_TYPES } from '../const';
import type {
  City,
  CityName,
  Comment,
  Location,
  NewOffer,
  Offer,
  OfferPreview,
  Type,
  User,
} from '../types/types';

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  type: string;
};

export type ApiOfferPreview = {
  id: string;
  name: string;
  price: number;
  houseType: Type;
  isFavorite: boolean;
  city: string;
  location: Location;
  preimage: string;
  isPremium: boolean;
  rating: number;
  commentsCount: number;
};

export type ApiOffer = ApiOfferPreview & {
  description: string;
  images: string[];
  roomsCount: number;
  guestsCount: number;
  conveniences: string[];
  author: string;
  location: Location;
};

export type ApiComment = {
  id: string;
  text: string;
  publicationDate: string;
  rating: number;
  author: string;
};

export type ApiOfferWrite = {
  name: string;
  description: string;
  city: string;
  preimage: string;
  images: string[];
  isPremium: boolean;
  houseType: Type;
  roomsCount: number;
  guestsCount: number;
  price: number;
  conveniences: string[];
  location: Location;
};

const DEFAULT_AVATAR = 'img/avatar.svg';
const DEFAULT_HOST_NAME = 'Host';
const DEFAULT_ROOM_IMAGE = 'img/room.jpg';
const DEFAULT_APARTMENT_IMAGE = 'img/apartment-01.jpg';
const ROOM_TYPE: Type = 'room';

const getCity = (cityName: string): City => {
  const name = CITIES.find((city) => city === cityName);

  if (!name) {
    throw new Error(`Unsupported city returned by the API: ${cityName}`);
  }

  return {
    name: name as CityName,
    location: CityLocation[name as CityName],
  };
};

const getAvatarUrl = (photoUrl: string): string => {
  if (/^https?:\/\//i.test(photoUrl)) {
    return photoUrl;
  }

  return `${BACKEND_URL}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
};

export const mapApiUser = (user: ApiUser): User => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatarUrl: getAvatarUrl(user.photoUrl),
  isPro: user.type === USER_TYPES.Pro,
});

const mapHost = (authorId: string): User => ({
  id: authorId,
  name: DEFAULT_HOST_NAME,
  email: '',
  avatarUrl: DEFAULT_AVATAR,
  isPro: false,
});

const mapImageUrl = (imageUrl: string, type: Type): string => {
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  if (imageUrl.startsWith('/')) {
    return `${BACKEND_URL}${imageUrl}`;
  }

  return type === ROOM_TYPE ? DEFAULT_ROOM_IMAGE : DEFAULT_APARTMENT_IMAGE;
};

export const mapApiOfferPreview = (offer: ApiOfferPreview): OfferPreview => {
  const city = getCity(offer.city);

  return {
    id: offer.id,
    price: offer.price,
    rating: offer.rating,
    title: offer.name,
    isPremium: offer.isPremium,
    isFavorite: offer.isFavorite,
    city,
    location: offer.location,
    previewImage: mapImageUrl(offer.preimage, offer.houseType),
    type: offer.houseType,
  };
};

export const mapApiOffer = (offer: ApiOffer): Offer => ({
  ...mapApiOfferPreview(offer),
  bedrooms: offer.roomsCount,
  description: offer.description,
  goods: offer.conveniences,
  host: mapHost(offer.author),
  images: offer.images.map((image) => mapImageUrl(image, offer.houseType)),
  maxAdults: offer.guestsCount,
  authorId: offer.author,
  location: offer.location,
});

export const mapApiComment = (comment: ApiComment, currentUser?: User | null): Comment => ({
  id: comment.id,
  comment: comment.text,
  date: comment.publicationDate,
  rating: comment.rating,
  user: currentUser?.id === comment.author ? currentUser : mapHost(comment.author),
});

export const mapOfferToApi = (offer: NewOffer | Offer): ApiOfferWrite => ({
  name: offer.title,
  description: offer.description,
  city: offer.city.name,
  preimage: offer.previewImage,
  images: offer.images,
  isPremium: offer.isPremium,
  houseType: offer.type,
  roomsCount: offer.bedrooms,
  guestsCount: offer.maxAdults,
  price: offer.price,
  conveniences: offer.goods,
  location: offer.location,
});
