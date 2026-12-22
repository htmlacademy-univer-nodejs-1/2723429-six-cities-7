import { FormEvent, useCallback, useState } from 'react';
import Select from 'react-select';
import { toast } from 'react-toastify';

import { City, NewOffer, Offer } from '../../types/types';

import LocationPicker from '../location-picker/location-picker';
import { CITIES, CityLocation, GOODS, OFFER_FORM_CONSTRAINTS, TYPES } from '../../const';
import { capitalize } from '../../utils';

enum FormFieldName {
  Title = 'title',
  Description = 'description',
  CityName = 'cityName',
  PreviewImage = 'previewImage',
  IsPremium = 'isPremium',
  Type = 'type',
  Bedrooms = 'bedrooms',
  MaxAdults = 'maxAdults',
  Price = 'price',
  Image = 'image-',
  Good = 'good-',
}

const getGoods = (
  entries: IterableIterator<[string, FormDataEntryValue]>
): string[] => {
  const chosenGoods: string[] = [];
  for (const [fieldName] of entries) {
    if (fieldName.startsWith(FormFieldName.Good)) {
      chosenGoods.push(fieldName.slice(FormFieldName.Good.length));
    }
  }
  return chosenGoods;
};

const getImages = (
  entries: IterableIterator<[string, FormDataEntryValue]>
): string[] => {
  const images: string[] = [];

  for (const [name, value] of entries) {
    if (name.startsWith(FormFieldName.Image)) {
      images[Number(name.slice(FormFieldName.Image.length))] = String(value);
    }
  }

  return images;
};

const getCity = (cityName: FormDataEntryValue | null): City => {
  const name = String(cityName);
  if (cityName && CITIES.includes(name)) {
    return {
      name,
      location: CityLocation[name],
    };
  }

  return { name: CITIES[0], location: CityLocation[CITIES[0]] };
};

type OfferFormProps<T> = {
  offer: T;
  onSubmit: (offerData: T) => void;
};

const OfferForm = <T extends Offer | NewOffer>({
  offer,
  onSubmit,
}: OfferFormProps<T>): JSX.Element => {
  const {
    title,
    description,
    city,
    previewImage,
    isPremium,
    type,
    bedrooms,
    maxAdults,
    price,
    goods: chosenGoods,
    location,
    images,
  } = offer;
  const [chosenLocation, setChosenLocation] = useState(location);
  const [chosenCity, setChosenCity] = useState(city);

  const handleCityChange = (value: keyof typeof CityLocation) => {
    setChosenCity(getCity(value));
    setChosenLocation(CityLocation[value]);
  };

  const handleLocationChange = useCallback(
    ({ lat, lng }: { lat: number; lng: number }) => {
      setChosenLocation({ latitude: lat, longitude: lng });
    },
    []
  );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const goods = getGoods(formData.entries());

    if (goods.length === 0) {
      toast.warn('Select at least one convenience.');
      return;
    }

    const data = {
      ...offer,
      title: String(formData.get(FormFieldName.Title)),
      description: String(formData.get(FormFieldName.Description)),
      city: getCity(formData.get(FormFieldName.CityName)),
      previewImage: String(formData.get(FormFieldName.PreviewImage)),
      images: getImages(formData.entries()),
      isPremium: formData.get(FormFieldName.IsPremium) === 'on',
      type: String(formData.get(FormFieldName.Type)),
      bedrooms: Number(formData.get(FormFieldName.Bedrooms)),
      maxAdults: Number(formData.get(FormFieldName.MaxAdults)),
      price: Number(formData.get(FormFieldName.Price)),
      goods,
      location: chosenLocation,
    };

    onSubmit(data as T);
  };

  return (
    <form
      className="form offer-form"
      action="#"
      method="post"
      onSubmit={handleFormSubmit}
    >
      <fieldset className="title-fieldset">
        <div className="form__input-wrapper">
          <label htmlFor="title" className="title-fieldset__label">
            Title
          </label>
          <input
            className="form__input title-fieldset__text-input"
            placeholder="Title"
            name={FormFieldName.Title}
            id="title"
            required
            minLength={OFFER_FORM_CONSTRAINTS.Title.MinLength}
            maxLength={OFFER_FORM_CONSTRAINTS.Title.MaxLength}
            defaultValue={title}
          />
        </div>
        <div className="title-fieldset__checkbox-wrapper">
          <input
            className="form__input"
            type="checkbox"
            name={FormFieldName.IsPremium}
            id="isPremium"
            defaultChecked={isPremium}
          />
          <label htmlFor="isPremium" className="title-fieldset__checkbox-label">
            Premium
          </label>
        </div>
      </fieldset>
      <div className="form__input-wrapper">
        <label htmlFor="description" className="offer-form__label">
          Description
        </label>
        <textarea
          className="form__input offer-form__textarea"
          placeholder="Description"
          name={FormFieldName.Description}
          id="description"
          required
          minLength={OFFER_FORM_CONSTRAINTS.Description.MinLength}
          maxLength={OFFER_FORM_CONSTRAINTS.Description.MaxLength}
          defaultValue={description}
        />
      </div>
      <div className="form__input-wrapper">
        <label htmlFor="previewImage" className="offer-form__label">
          Preview Image
        </label>
        <input
          className="form__input offer-form__text-input"
          type="url"
          placeholder="Preview image"
          name={FormFieldName.PreviewImage}
          id="previewImage"
          required
          defaultValue={previewImage}
        />
      </div>
      <fieldset className="offer-form__images">
        <legend className="offer-form__label">
          Offer images ({OFFER_FORM_CONSTRAINTS.ImageCount} required)
        </legend>
        {Array.from({ length: OFFER_FORM_CONSTRAINTS.ImageCount }, (_, index) => (
          <div className="form__input-wrapper" key={`image-${index}`}>
            <label htmlFor={`image-${index}`} className="offer-form__label">
              Image {index + OFFER_FORM_CONSTRAINTS.ImageLabelOffset}
            </label>
            <input
              className="form__input offer-form__text-input"
              type="url"
              name={`${FormFieldName.Image}${index}`}
              id={`image-${index}`}
              placeholder="https://example.com/image.jpg"
              required
              defaultValue={images[index] ?? ''}
            />
          </div>
        ))}
      </fieldset>
      <fieldset className="type-fieldset">
        <div className="form__input-wrapper">
          <label htmlFor="type" className="type-fieldset__label">
            Type
          </label>
          <Select
            className="type-fieldset__select"
            classNamePrefix="react-select"
            name={FormFieldName.Type}
            id="type"
            defaultValue={{ value: type, label: capitalize(type) }}
            options={TYPES.map((typeItem) => ({
              value: typeItem,
              label: capitalize(typeItem),
            }))}
          />
        </div>
        <div className="form__input-wrapper">
          <label htmlFor="price" className="type-fieldset__label">
            Price
          </label>
          <input
            className="form__input type-fieldset__number-input"
            type="number"
            placeholder={String(OFFER_FORM_CONSTRAINTS.Price.Min)}
            name={FormFieldName.Price}
            id="price"
            min={OFFER_FORM_CONSTRAINTS.Price.Min}
            max={OFFER_FORM_CONSTRAINTS.Price.Max}
            required
            defaultValue={price}
          />
        </div>
        <div className="form__input-wrapper">
          <label htmlFor="bedrooms" className="type-fieldset__label">
            Bedrooms
          </label>
          <input
            className="form__input type-fieldset__number-input"
            type="number"
            placeholder={String(OFFER_FORM_CONSTRAINTS.Bedrooms.Min)}
            name={FormFieldName.Bedrooms}
            id="bedrooms"
            required
            step={OFFER_FORM_CONSTRAINTS.IntegerStep}
            min={OFFER_FORM_CONSTRAINTS.Bedrooms.Min}
            max={OFFER_FORM_CONSTRAINTS.Bedrooms.Max}
            defaultValue={bedrooms}
          />
        </div>
        <div className="form__input-wrapper">
          <label htmlFor="maxAdults" className="type-fieldset__label">
            Max adults
          </label>
          <input
            className="form__input type-fieldset__number-input"
            type="number"
            placeholder={String(OFFER_FORM_CONSTRAINTS.MaxAdults.Min)}
            name={FormFieldName.MaxAdults}
            id="maxAdults"
            required
            step={OFFER_FORM_CONSTRAINTS.IntegerStep}
            min={OFFER_FORM_CONSTRAINTS.MaxAdults.Min}
            max={OFFER_FORM_CONSTRAINTS.MaxAdults.Max}
            defaultValue={maxAdults}
          />
        </div>
      </fieldset>
      <fieldset className="goods-list">
        <h2 className="goods-list__title">Goods</h2>
        <ul className="goods-list__list">
          {GOODS.map((good) => (
            <li key={good} className="goods-list__item">
              <input
                type="checkbox"
                id={good}
                name={`${FormFieldName.Good}${good}`}
                defaultChecked={chosenGoods.includes(good)}
              />
              <label className="goods-list__label" htmlFor={good}>
                {good}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="form__input-wrapper location-picker">
        <label htmlFor="cityName" className="location-picker__label">
          Location
        </label>
        <Select
          className="location-picker__select"
          classNamePrefix="react-select"
          name={FormFieldName.CityName}
          id="cityName"
          defaultValue={{ value: city.name, label: city.name }}
          options={CITIES.map((cityItem) => ({
            value: cityItem,
            label: cityItem,
          }))}
          onChange={(evt) => {
            if (evt) {
              handleCityChange(evt.value);
            }
          }}
        />
      </div>
      <LocationPicker
        city={chosenCity}
        onChange={handleLocationChange}
        location={chosenLocation}
      />
      <button className="form__submit button" type="submit">
        Save
      </button>
    </form>
  );
};

export default OfferForm;
