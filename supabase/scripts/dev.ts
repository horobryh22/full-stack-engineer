// Local run in one command: `deno task dev:start` from the repo root.
// Runs the existing tasks in order: sb:start, sb:serve, tunnel, then register on the new tunnel address,
// and keeps serve and the tunnel running. Ctrl+C stops both; the stack stays up (`deno task dev:stop` stops everything).

const TUNNEL_URL = /https:\/\/[\w-]+\.trycloudflare\.com/;
const TUNNEL_READY = 'Registered tunnel connection';
// A new trycloudflare.com host appears in DNS 15-60 s after the tunnel connects (measured 2026-12-17). Resolvers cache
// a miss (60 s by the zone's SOA, and Telegram's for minutes), and a failed setWebhook also clears the current webhook.
// So Telegram is asked only once Google's DNS-over-HTTPS resolves the host. Polling starts late, because every miss
// is cached there too and would hide the host for another minute.
const DNS_URL = 'https://dns.google/resolve';
const DNS_FIRST_CHECK_MS = 20_000;
const DNS_RETRY_MS = 5_000;
const DNS_TIMEOUT_MS = 180_000;
const REGISTER_RETRY_MS = 10_000;
const REGISTER_ATTEMPTS = 3;

const running = new Set<Deno.ChildProcess>();
const stopped = Promise.withResolvers<void>();
let stopping = false;

function log(message: string, color = 'cyan') {
  console.log(`%c[dev]%c ${message}`, `color: ${color}; font-weight: bold`, '');
}

// Resolves early on Ctrl+C, so a pending wait never delays the exit.
function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    stopped.promise.then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

function spawn(name: string, options: Deno.CommandOptions = {}) {
  const child = new Deno.Command('deno', { args: ['task', '--quiet', name], ...options }).spawn();
  running.add(child);
  child.status.then(() => running.delete(child));
  return child;
}

async function run(name: string) {
  const { success } = await spawn(name).status;
  if (!success) throw new Error(`deno task ${name} failed`);
}

async function* lines(stream: ReadableStream<Uint8Array>) {
  let rest = '';
  for await (const chunk of stream.pipeThrough(new TextDecoderStream())) {
    const parts = (rest + chunk).split('\n');
    rest = parts.pop()!;
    yield* parts;
  }
  if (rest) yield rest;
}

// Waits for a live connection, not just an address, then returns the address.
async function startTunnel() {
  const child = spawn('tunnel', { stderr: 'piped' });
  const output = lines(child.stderr);
  const seen: string[] = [];
  let url: string | undefined;
  for (let line = await output.next(); !line.done; line = await output.next()) {
    seen.push(line.value);
    url ??= line.value.match(TUNNEL_URL)?.[0];
    if (url && line.value.includes(TUNNEL_READY)) {
      void forwardProblems(output);
      return { child, url };
    }
  }
  throw new Error(`cloudflared exited before the tunnel was ready:\n${seen.join('\n')}`);
}

// Keeps reading, or cloudflared blocks once the pipe fills up; passes on only its warnings and errors,
// except the ones it logs while shutting down on Ctrl+C.
async function forwardProblems(output: AsyncGenerator<string>) {
  for await (const line of output) if (!stopping && / (WRN|ERR) /.test(line)) console.error(line);
}

async function resolves(host: string) {
  try {
    const response = await fetch(`${DNS_URL}?name=${host}&type=A`);
    const { Answer } = await response.json();
    return Array.isArray(Answer) && Answer.length > 0;
  } catch {
    return false; // a network hiccup counts as not resolved yet
  }
}

async function waitForDns(host: string) {
  log('Waiting for the tunnel host to appear in DNS (usually under a minute)');
  const deadline = Date.now() + DNS_TIMEOUT_MS;
  await sleep(DNS_FIRST_CHECK_MS);
  while (!stopping && !(await resolves(host))) {
    if (Date.now() > deadline) throw new Error(`${host} did not appear in DNS within ${DNS_TIMEOUT_MS / 1000} s`);
    await sleep(DNS_RETRY_MS);
  }
  if (stopping) throw new Error('stopped');
}

// Retries only a resolve failure: Telegram's resolver may lag a little behind Google's.
async function register(webhookUrl: string) {
  for (let attempt = 1; ; attempt++) {
    const child = spawn('register', { env: { WEBHOOK_URL: webhookUrl }, stderr: 'piped' });
    const [{ success }, errors] = await Promise.all([child.status, new Response(child.stderr).text()]);
    if (success) return;
    if (stopping) throw new Error('stopped');
    if (attempt === REGISTER_ATTEMPTS || !errors.includes('Failed to resolve host')) {
      throw new Error(`deno task register failed:\n${errors.trim()}`);
    }
    log(`Telegram cannot resolve the tunnel host yet, retrying (${attempt}/${REGISTER_ATTEMPTS - 1})`, 'yellow');
    await sleep(REGISTER_RETRY_MS);
  }
}

function stop() {
  if (stopping) return;
  stopping = true;
  stopped.resolve();
  log('Stopping serve and the tunnel...');
  for (const child of running) {
    try {
      child.kill('SIGINT');
    } catch {
      // exited in the meantime
    }
  }
}

const signals = ['SIGINT', 'SIGTERM'] as const;
for (const signal of signals) Deno.addSignalListener(signal, stop);

try {
  log('Starting the Supabase stack');
  await run('sb:start');

  log('Serving functions with hot reload');
  const serve = spawn('sb:serve');

  log('Opening the tunnel');
  const tunnel = await startTunnel();
  log(`Tunnel: ${tunnel.url}`);

  await waitForDns(new URL(tunnel.url).host);
  log('Registering the webhook');
  await register(`${tunnel.url}/functions/v1`);
  log(`Ready: webhook set to ${tunnel.url}/functions/v1. Ctrl+C stops serve and the tunnel; the stack stays up (deno task dev:stop stops everything)`, 'green');

  const exited = await Promise.race([
    serve.status.then(() => 'sb:serve'),
    tunnel.child.status.then(() => 'tunnel'),
  ]);
  if (!stopping) throw new Error(`deno task ${exited} exited`);
} catch (error) {
  if (!stopping) {
    console.error(`%c[dev]%c ${error instanceof Error ? error.message : error}`, 'color: red; font-weight: bold', '');
    Deno.exitCode = 1;
  }
} finally {
  stop();
  await Promise.all([...running].map((child) => child.status));
  for (const signal of signals) Deno.removeSignalListener(signal, stop);
  log('Stopped');
}
