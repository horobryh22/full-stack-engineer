const LATEST_URL = 'https://api.frankfurter.dev/v1/latest';

export const frankfurter = {
  async getRate(from, to) {
    const params = new URLSearchParams({ base: from, symbols: to });
    const url = `${LATEST_URL}?${params}`;
    const response = await fetch(url);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Frankfurter request failed: ${response.status} ${url}`);
    const data = await response.json();
    return { rate: data.rates[to], date: data.date };
  },
};
