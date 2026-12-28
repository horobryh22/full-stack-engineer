import { telegram } from '../adapters/telegram.ts';
import { weatherApi } from '../adapters/weather-api.ts';
import { weatherPresenter } from '../presentation/bot/presenters/weather-presenter.ts';

export const weatherUseCase = {
  isValid({ city }: { city: string }) {
    return Boolean(city);
  },

  async current({ chatId, city }: { chatId: number; city: string }) {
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
