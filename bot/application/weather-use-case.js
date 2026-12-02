import { openMeteo } from '../adapters/open-meteo.js';
import { telegram } from '../adapters/telegram.js';

export const weatherUseCase = {
  async current({ chatId, city }) {
    if (!city) {
      await telegram.sendMessage(chatId, 'Укажи город: /weather Минск');
      return;
    }

    try {
      const place = await openMeteo.findCity(city);
      if (!place) {
        await telegram.sendMessage(chatId, `Не нашёл город «${city}»`);
        return;
      }

      const { temperature, feelsLike, description } = await openMeteo.getCurrentWeather(place.latitude, place.longitude);
      await telegram.sendMessage(
        chatId,
        `Сейчас в городе ${place.name} (${place.country}): ${temperature}°C, ощущается как ${feelsLike}°C, ${description}`,
      );
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, 'Не удалось получить погоду, попробуй позже');
    }
  },
};
