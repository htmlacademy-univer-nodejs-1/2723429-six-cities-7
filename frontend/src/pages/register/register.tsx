import type { FormEvent, MouseEvent } from 'react';
import { Link } from 'react-router-dom';

import type { CityName } from '../../types/types';
import { useAppDispatch } from '../../hooks';
import { registerUser } from '../../store/action';
import { getRandomElement } from '../../utils';
import { AppRoute, CITIES, PASSWORD_CONSTRAINTS } from '../../const';
import { setCity } from '../../store/site-process/site-process';

const Register = (): JSX.Element => {
  const dispatch = useAppDispatch();

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    dispatch(registerUser({
      name: String(formData.get('name')),
      email: String(formData.get('email')),
      password: String(formData.get('password')),
      isPro: formData.get('isPro') === 'on',
    }));
  };

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const cityName = e.currentTarget.textContent as CityName;
    dispatch(setCity(cityName));
  };

  return (
    <main className="page__main page__main--login">
      <div className="page__login-container container">
        <section className="login">
          <h1 className="login__title">Sign up</h1>
          <form className="login__form form register-form" action="#" method="post" onSubmit={handleFormSubmit}>
            <div className="login__input-wrapper form__input-wrapper">
              <label className="visually-hidden">Name</label>
              <input
                className="login__input form__input"
                type="text"
                name="name"
                placeholder="Name"
                required
                minLength={1}
                maxLength={15}
              />
            </div>
            <div className="login__input-wrapper form__input-wrapper">
              <label className="visually-hidden">E-mail</label>
              <input
                className="login__input form__input"
                type="email"
                name="email"
                placeholder="Email"
                required
              />
            </div>
            <div className="login__input-wrapper form__input-wrapper">
              <label className="visually-hidden" htmlFor="password">Password</label>
              <input
                id="password"
                className="login__input form__input"
                type="password"
                name="password"
                placeholder="Password"
                required
                minLength={PASSWORD_CONSTRAINTS.MinLength}
                maxLength={PASSWORD_CONSTRAINTS.MaxLength}
                aria-describedby="password-hint"
              />
              <small id="password-hint">
                Password must contain {PASSWORD_CONSTRAINTS.MinLength}-{PASSWORD_CONSTRAINTS.MaxLength} characters.
              </small>
            </div>
            <div className="register-form__is-pro-wrapper">
              <input
                type="checkbox"
                name="isPro"
                id="isPro"
              />
              <label htmlFor="isPro" className="register-form__is-pro-label">
          Create pro account
              </label>
            </div>
            <button
              className="login__submit form__submit button"
              type="submit"
            >
                Sign up
            </button>
          </form>
        </section>
        <section className="locations locations--login locations--current">
          <div className="locations__item">
            <Link className="locations__item-link" onClick={handleLinkClick} to={AppRoute.Root}>
              <span>{getRandomElement<CityName>(CITIES)}</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
