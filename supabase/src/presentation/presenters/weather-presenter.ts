const CONDITION_TEXT: Record<string, string> = {
  'clear': 'ясно',
  'partly-cloudy': 'переменная облачность',
  'cloudy': 'облачно',
  'overcast': 'пасмурно',
  'haze': 'дымка',
  'dust': 'пыль в воздухе',
  'blowing-dust': 'пылевой ветер',
  'dust-storm': 'пыльная буря',
  'sandstorm': 'песчаная буря',
  'mist': 'лёгкий туман',
  'smoke': 'дым',
  'smog': 'смог',
  'possible-rain': 'местами дождь',
  'possible-snow': 'местами снег',
  'possible-sleet': 'местами мокрый снег',
  'possible-freezing-drizzle': 'местами ледяная морось',
  'possible-thunderstorm': 'возможна гроза',
  'blowing-snow': 'метель',
  'blizzard': 'снежная буря',
  'fog': 'туман',
  'freezing-fog': 'ледяной туман',
  'light-drizzle': 'слабая морось',
  'freezing-drizzle': 'ледяная морось',
  'heavy-freezing-drizzle': 'сильная ледяная морось',
  'light-rain': 'небольшой дождь',
  'rain': 'дождь',
  'heavy-rain': 'сильный дождь',
  'light-freezing-rain': 'слабый ледяной дождь',
  'freezing-rain': 'ледяной дождь',
  'light-sleet': 'небольшой мокрый снег',
  'sleet': 'мокрый снег',
  'light-snow': 'небольшой снег',
  'snow': 'снег',
  'heavy-snow': 'сильный снег',
  'ice-pellets': 'ледяная крупа',
  'light-showers': 'слабый ливень',
  'showers': 'ливень',
  'heavy-showers': 'сильный ливень',
  'light-sleet-showers': 'слабый ливневый мокрый снег',
  'sleet-showers': 'ливневый мокрый снег',
  'light-snow-showers': 'слабый снегопад',
  'snow-showers': 'снегопад',
  'thunderstorm-rain': 'гроза с небольшим дождём',
  'thunderstorm-heavy-rain': 'гроза с сильным дождём',
  'thunderstorm-snow': 'гроза со снегом',
  'thunderstorm-heavy-snow': 'гроза с сильным снегом',
};

const HINT = 'Формат: /weather <город>\nНапример: /weather Минск';

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

export const weatherPresenter = {
  invalid: () => `🤔 Не указан город.\n${HINT}`,

  cityNotFound: (city: string) => `❌ Не нашёл город «${city}».\n${HINT}`,

  unavailable: () => '⚠️ Сервис погоды сейчас недоступен, попробуй позже.',

  current: ({ place, time, temperature, feelsLike, humidity, windSpeed, condition }: {
    place: { name: string; country: string };
    time: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    condition: string;
  }) =>
    `🌤 ${place.name}, ${place.country} (${time})\n` +
    `${capitalize(CONDITION_TEXT[condition] ?? 'без описания')}, ${temperature}°C (ощущается как ${feelsLike}°C)\n` +
    `Ветер ${windSpeed} км/ч, влажность ${humidity}%`,
};
