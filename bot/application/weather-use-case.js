import { openMeteo } from '../adapters/open-meteo.js';
import { telegram } from '../adapters/telegram.js';

const CONDITION_TEXT = {
  'clear': 'ясно',
  'mostly-clear': 'преимущественно ясно',
  'partly-cloudy': 'переменная облачность',
  'overcast': 'пасмурно',
  'fog': 'туман',
  'rime-fog': 'туман с изморозью',
  'light-drizzle': 'слабая морось',
  'drizzle': 'морось',
  'heavy-drizzle': 'сильная морось',
  'light-freezing-drizzle': 'слабая ледяная морось',
  'freezing-drizzle': 'ледяная морось',
  'light-rain': 'небольшой дождь',
  'rain': 'дождь',
  'heavy-rain': 'сильный дождь',
  'light-freezing-rain': 'слабый ледяной дождь',
  'freezing-rain': 'ледяной дождь',
  'light-snow': 'небольшой снег',
  'snow': 'снег',
  'heavy-snow': 'сильный снег',
  'snow-grains': 'снежная крупа',
  'light-showers': 'слабый ливень',
  'showers': 'ливень',
  'heavy-showers': 'сильный ливень',
  'light-snow-showers': 'слабый снегопад',
  'heavy-snow-showers': 'сильный снегопад',
  'thunderstorm': 'гроза',
  'thunderstorm-light-hail': 'гроза с небольшим градом',
  'thunderstorm-heavy-hail': 'гроза с сильным градом',
};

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

      const { temperature, feelsLike, condition } = await openMeteo.getCurrentWeather(place.latitude, place.longitude);
      await telegram.sendMessage(
        chatId,
        `Сейчас в городе ${place.name} (${place.country}): ${temperature}°C, ощущается как ${feelsLike}°C, ${CONDITION_TEXT[condition] ?? 'без описания'}`,
      );
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, 'Не удалось получить погоду, попробуй позже');
    }
  },
};
