import { env } from '../env.ts';

const CURRENT_URL = 'https://api.weatherapi.com/v1/current.json';
const LOCATION_NOT_FOUND = 1006;

// WeatherAPI condition codes (https://www.weatherapi.com/docs/conditions.json) -> provider-neutral conditions
const CONDITIONS: Record<number, string> = {
  1000: 'clear',
  1003: 'partly-cloudy',
  1006: 'cloudy',
  1009: 'overcast',
  1012: 'haze',
  1015: 'dust',
  1018: 'blowing-dust',
  1021: 'dust-storm',
  1024: 'sandstorm',
  1027: 'sandstorm',
  1030: 'mist',
  1033: 'smoke',
  1036: 'smoke',
  1039: 'smog',
  1042: 'smog',
  1045: 'dust',
  1048: 'dust',
  1063: 'possible-rain',
  1066: 'possible-snow',
  1069: 'possible-sleet',
  1072: 'possible-freezing-drizzle',
  1087: 'possible-thunderstorm',
  1114: 'blowing-snow',
  1117: 'blizzard',
  1135: 'fog',
  1147: 'freezing-fog',
  1150: 'light-drizzle',
  1153: 'light-drizzle',
  1168: 'freezing-drizzle',
  1171: 'heavy-freezing-drizzle',
  1180: 'light-rain',
  1183: 'light-rain',
  1186: 'rain',
  1189: 'rain',
  1192: 'heavy-rain',
  1195: 'heavy-rain',
  1198: 'light-freezing-rain',
  1201: 'freezing-rain',
  1204: 'light-sleet',
  1207: 'sleet',
  1210: 'light-snow',
  1213: 'light-snow',
  1216: 'snow',
  1219: 'snow',
  1222: 'heavy-snow',
  1225: 'heavy-snow',
  1237: 'ice-pellets',
  1240: 'light-showers',
  1243: 'showers',
  1246: 'heavy-showers',
  1249: 'light-sleet-showers',
  1252: 'sleet-showers',
  1255: 'light-snow-showers',
  1258: 'snow-showers',
  1261: 'ice-pellets',
  1264: 'ice-pellets',
  1273: 'thunderstorm-rain',
  1276: 'thunderstorm-heavy-rain',
  1279: 'thunderstorm-snow',
  1282: 'thunderstorm-heavy-snow',
};

export const weatherApi = {
  async getCurrentWeather(city: string) {
    const params = new URLSearchParams({ key: env.WEATHER_API_KEY, q: city });
    const response = await fetch(`${CURRENT_URL}?${params}`);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      if (body?.error?.code === LOCATION_NOT_FOUND) return null;
      throw new Error(`WeatherAPI request failed: ${response.status} code ${body?.error?.code} ${body?.error?.message}`);
    }

    const { location, current } = await response.json();
    return {
      place: { name: location.name, country: location.country },
      time: current.last_updated,
      temperature: current.temp_c,
      feelsLike: current.feelslike_c,
      humidity: current.humidity,
      windSpeed: current.wind_kph,
      condition: CONDITIONS[current.condition.code] ?? 'unknown',
    };
  },
};
