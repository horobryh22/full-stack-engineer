const JOKE_URL = 'https://v2.jokeapi.dev/joke';
const NO_MATCHING_JOKE = 106;

type JokeBody = { type?: string; joke?: string; setup?: string; delivery?: string };
export type Joke = { text: string } | { setup: string; delivery: string };

function toJoke({ type, joke, setup, delivery }: JokeBody): Joke {
  if (type === 'single' && joke) return { text: joke };
  if (type === 'twopart' && setup && delivery) return { setup, delivery };
  throw new Error(`JokeAPI returned an unexpected joke: type ${type}`);
}

export const jokeApi = {
  async getJoke(category: string): Promise<Joke | null> {
    const url = `${JOKE_URL}/${encodeURIComponent(category || 'Any')}?safe-mode`;
    const response = await fetch(url);
    const body = await response.json().catch(() => ({}));

    if (body.code === NO_MATCHING_JOKE) return null;
    if (!response.ok || body.error) {
      throw new Error(`JokeAPI request failed: ${response.status} code ${body.code} ${body.message}`);
    }

    return toJoke(body);
  },
};
