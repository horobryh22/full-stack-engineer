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
  'heavy-thunderstorm': 'сильная гроза',
  'thunderstorm-light-hail': 'гроза с небольшим градом',
  'thunderstorm-heavy-hail': 'гроза с сильным градом',
};

const HINT = 'Формат: /weather <город>\nНапример: /weather Минск';

const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

export const weatherUseCase = {
  isValid({ city }) {
    return Boolean(city);
  },

  async current({ chatId, city }) {
    if (!weatherUseCase.isValid({ city })) {
      await telegram.sendMessage(chatId, `🤔 Не указан город.\n${HINT}`);
      return;
    }

    try {
      const place = await openMeteo.findCity(city);
      if (!place) {
        await telegram.sendMessage(chatId, `❌ Не нашёл город «${city}».\n${HINT}`);
        return;
      }

      const { time, temperature, feelsLike, humidity, windSpeed, condition } = await openMeteo.getCurrentWeather(
        place.latitude,
        place.longitude,
      );
      const description = capitalize(CONDITION_TEXT[condition] ?? 'без описания');
      await telegram.sendMessage(
        chatId,
        `🌤 ${place.name}, ${place.country} (${time})\n` +
          `${description}, ${temperature}°C (ощущается как ${feelsLike}°C)\n` +
          `Ветер ${windSpeed} км/ч, влажность ${humidity}%`,
      );
    } catch (error) {
      console.error(error);
      await telegram.sendMessage(chatId, '⚠️ Сервис погоды сейчас недоступен, попробуй позже.');
    }
  },
};
