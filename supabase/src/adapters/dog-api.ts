const RANDOM_URL = 'https://dog.ceo/api/breeds/image/random';

export const dogApi = {
  async getRandomImage() {
    const response = await fetch(RANDOM_URL);
    const body = await response.json().catch(() => null);

    if (!response.ok || body?.status !== 'success' || typeof body.message !== 'string') {
      throw new Error(`Dog CEO request failed: ${response.status} ${body?.message}`);
    }
    return body.message;
  },
};
