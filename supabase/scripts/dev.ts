// Local run in one command: `deno task dev:start` from the repo root.
// Runs the existing tasks in order: sb:start, sb:serve, tunnel, then register on the tunnel address,
// and keeps serve and the tunnel running. Ctrl+C stops both; the stack stays up (`deno task dev:stop` stops everything).

const TUNNEL_URL = /started tunnel.* url=(https:\/\/\S+)/;

const running = new Set<Deno.ChildProcess>();
let stopping = false;

function log(message: string, color = 'cyan') {
  console.log(`%c[dev]%c ${message}`, `color: ${color}; font-weight: bold`, '');
}

function spawn(name: string, options: Deno.CommandOptions = {}) {
  const child = new Deno.Command('deno', { args: ['task', '--quiet', name], ...options }).spawn();
  running.add(child);
  child.status.then(() => running.delete(child));
  return child;
}

async function run(name: string, options?: Deno.CommandOptions) {
  const { success } = await spawn(name, options).status;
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

async function startTunnel() {
  const child = spawn('tunnel', { stdout: 'piped' });
  const output = lines(child.stdout);
  const seen: string[] = [];
  for (let line = await output.next(); !line.done; line = await output.next()) {
    seen.push(line.value);
    const url = line.value.match(TUNNEL_URL)?.[1];
    if (url) {
      void forwardProblems(output);
      return { child, url };
    }
  }
  throw new Error(`ngrok exited before the tunnel was ready:\n${seen.join('\n')}`);
}

// Keeps reading, or ngrok blocks once the pipe fills up; passes on only its warnings and errors,
// except the ones it logs while shutting down on Ctrl+C.
async function forwardProblems(output: AsyncGenerator<string>) {
  for await (const line of output) if (!stopping && / lvl=(warn|eror|crit) /.test(line)) console.error(line);
}

function stop() {
  if (stopping) return;
  stopping = true;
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

  log('Registering the webhook');
  await run('register', { env: { WEBHOOK_URL: `${tunnel.url}/functions/v1` } });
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
