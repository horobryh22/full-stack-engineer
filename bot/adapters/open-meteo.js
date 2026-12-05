const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// WMO weather interpretation codes (https://open-meteo.com/en/docs) -> provider-neutral conditions
const CONDITIONS = {
  0: 'clear',
  1: 'mostly-clear',
  2: 'partly-cloudy',
  3: 'overcast',
  45: 'fog',
  48: 'rime-fog',
  51: 'light-drizzle',
  53: 'drizzle',
  55: 'heavy-drizzle',
  56: 'light-freezing-drizzle',
  57: 'freezing-drizzle',
  61: 'light-rain',
  63: 'rain',
  65: 'heavy-rain',
  66: 'light-freezing-rain',
  67: 'freezing-rain',
  71: 'light-snow',
  73: 'snow',
  75: 'heavy-snow',
  77: 'snow-grains',
  80: 'light-showers',
  81: 'showers',
  82: 'heavy-showers',
  85: 'light-snow-showers',
  86: 'heavy-snow-showers',
  95: 'thunderstorm',
  96: 'thunderstorm-light-hail',
  97: 'heavy-thunderstorm',
  99: 'thunderstorm-heavy-hail',
};

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Open-Meteo request failed: ${response.status} ${url}`);
  return response.json();
}

export const openMeteo = {
  async findCity(name) {
    const params = new URLSearchParams({ name, count: '1', language: 'ru', format: 'json' });
    const data = await getJson(`${GEOCODING_URL}?${params}`);
    const city = data.results?.[0];
    if (!city) return null;
    return { name: city.name, country: city.country, latitude: city.latitude, longitude: city.longitude };
  },

  async getCurrentWeather(latitude, longitude) {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m',
      timezone: 'auto',
    });
    const { current } = await getJson(`${FORECAST_URL}?${params}`);
    return {
      time: current.time.replace('T', ' '),
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      condition: CONDITIONS[current.weather_code] ?? 'unknown',
    };
  },
};
