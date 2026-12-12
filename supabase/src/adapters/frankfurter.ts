const RATE_URL = 'https://api.frankfurter.dev/v2/rate';

export const frankfurter = {
  async getRate(from: string, to: string): Promise<{ rate: number; date: string } | { unknownCurrency: string }> {
    const url = `${RATE_URL}/${encodeURIComponent(from)}/${encodeURIComponent(to)}`;
    const response = await fetch(url);
    if (response.status === 422) {
      const { message } = await response.json();
      return { unknownCurrency: message.split(': ').pop() };
    }
    if (response.status === 404) return { unknownCurrency: `${from}/${to}` };
    if (!response.ok) throw new Error(`Frankfurter request failed: ${response.status} ${url}`);
    const { rate, date } = await response.json();
    return { rate, date };
  },
};
