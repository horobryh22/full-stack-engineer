import { telegram } from '../adapters/telegram.js';
import { weatherApi } from '../adapters/weather-api.js';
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
      const weather = await weatherApi.getCurrentWeather(city);
      if (!weather) {
        await telegram.sendMessage(chatId, weatherPresenter.cityNotFound(city));
        return;
      }

      await telegram.sendMessage(chatId, weatherPresenter.current(weather));
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, weatherPresenter.unavailable());
    }
  },
};
