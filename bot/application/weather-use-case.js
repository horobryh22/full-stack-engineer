import { openMeteo } from '../adapters/open-meteo.js';
import { telegram } from '../adapters/telegram.js';
import { weatherPresenter } from '../presentation/presenters/weather-presenter.js';

export const weatherUseCase = {
  isValid({ city }) {
    return Boolean(city);
  },

  async current({ chatId, city }) {
    if (!weatherUseCase.isValid({ city })) {
      await telegram.sendMessage(chatId, weatherPresenter.invalid());
      return;
    }

    try {
      const place = await openMeteo.findCity(city);
      if (!place) {
        await telegram.sendMessage(chatId, weatherPresenter.cityNotFound(city));
        return;
      }

      const weather = await openMeteo.getCurrentWeather(place.latitude, place.longitude);
      await telegram.sendMessage(chatId, weatherPresenter.current({ place, ...weather }));
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, weatherPresenter.unavailable());
    }
  },
};
