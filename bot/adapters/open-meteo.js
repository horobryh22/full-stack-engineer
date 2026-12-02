const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// WMO weather interpretation codes: https://open-meteo.com/en/docs
const WEATHER_CODES = {
  0: 'ясно',
  1: 'преимущественно ясно',
  2: 'переменная облачность',
  3: 'пасмурно',
  45: 'туман',
  48: 'туман с изморозью',
  51: 'слабая морось',
  53: 'морось',
  55: 'сильная морось',
  56: 'слабая ледяная морось',
  57: 'ледяная морось',
  61: 'небольшой дождь',
  63: 'дождь',
  65: 'сильный дождь',
  66: 'слабый ледяной дождь',
  67: 'ледяной дождь',
  71: 'небольшой снег',
  73: 'снег',
  75: 'сильный снег',
  77: 'снежная крупа',
  80: 'слабый ливень',
  81: 'ливень',
  82: 'сильный ливень',
  85: 'слабый снегопад',
  86: 'сильный снегопад',
  95: 'гроза',
  96: 'гроза с небольшим градом',
  99: 'гроза с сильным градом',
};

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Open-Meteo request failed: ${response.status} ${url}`);
  return response.json();
}

export const openMeteo = {
  async findCity(name) {
    const params = new URLSearchParams({ name, count: '1', language: 'ru' });
    const data = await getJson(`${GEOCODING_URL}?${params}`);
    const city = data.results?.[0];
    if (!city) return null;
    return { name: city.name, country: city.country, latitude: city.latitude, longitude: city.longitude };
  },

  async getCurrentWeather(latitude, longitude) {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,apparent_temperature,weather_code',
      timezone: 'auto',
    });
    const { current } = await getJson(`${FORECAST_URL}?${params}`);
    return {
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      description: WEATHER_CODES[current.weather_code] ?? 'нет описания',
    };
  },
};
