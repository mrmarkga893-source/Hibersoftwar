import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import http from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const nextBin =
  [
    resolve(root, 'node_modules/next/dist/bin/next'),
    resolve(root, 'apps/website/frontend/node_modules/next/dist/bin/next'),
    resolve(root, 'apps/portal/frontend/node_modules/next/dist/bin/next'),
  ].find((p) => existsSync(p)) ||
  resolve(root, 'node_modules/next/dist/bin/next');

const publicPort = Number(process.env.PORT || 3000);

const services = [
  {
    name: 'api',
    port: 4000,
    cwd: resolve(root, 'apps/website/backend'),
    args: ['--max-old-space-size=160', 'dist/main.js'],
    env: { ...process.env, HOST: '127.0.0.1', API_PORT: '4000' },
  },
  {
    name: 'portal-api',
    port: 4100,
    cwd: resolve(root, 'apps/portal/backend'),
    args: ['--max-old-space-size=160', 'dist/main.js'],
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORTAL_API_PORT: '4100',
      WEBSITE_API_URL: 'http://127.0.0.1:4000',
    },
  },
  {
    name: 'web',
    port: 3002,
    cwd: resolve(root, 'apps/website/frontend'),
    args: ['--max-old-space-size=192', nextBin, 'start', '-H', '127.0.0.1', '-p', '3002'],
    env: { ...process.env, WEBSITE_API_URL: 'http://127.0.0.1:4000' },
  },
  {
    name: 'portal',
    port: 3001,
    cwd: resolve(root, 'apps/portal/frontend'),
    args: ['--max-old-space-size=192', nextBin, 'start', '-H', '127.0.0.1', '-p', '3001'],
    env: { ...process.env },
  },
];

const children = new Map();
const serviceStatus = {};
let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children.values()) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 500).unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

function startService(svc) {
  if (shuttingDown) return;
  serviceStatus[svc.name] = {
    port: svc.port,
    state: 'starting',
    restarts: (serviceStatus[svc.name]?.restarts ?? -1) + 1,
    lastExit: serviceStatus[svc.name]?.lastExit ?? null,
    lastError: serviceStatus[svc.name]?.lastError ?? '',
  };

  const child = spawn(process.execPath, svc.args, {
    cwd: svc.cwd,
    env: svc.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  children.set(svc.name, child);
  serviceStatus[svc.name].pid = child.pid;
  serviceStatus[svc.name].state = 'running';

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${svc.name}] ${chunk}`);
  });
  child.stderr.on('data', (chunk) => {
    const text = String(chunk);
    serviceStatus[svc.name].lastError = text.slice(-400);
    process.stderr.write(`[${svc.name}] ${text}`);
  });
  child.on('error', (err) => {
    serviceStatus[svc.name].lastError = err.message;
  });
  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    serviceStatus[svc.name].state = 'exited';
    serviceStatus[svc.name].lastExit = { code, signal, at: new Date().toISOString() };
    console.error(
      `[${svc.name}] exited (code=${code}, signal=${signal}); restarting in 2s...`,
    );
    setTimeout(() => startService(svc), 2000).unref();
  });
}

for (const svc of services) {
  startService(svc);
}

const agent = new http.Agent({ keepAlive: true, maxSockets: 64 });

function targetPortFor(urlPath) {
  if (urlPath.startsWith('/api/portal')) return 4100;
  if (urlPath.startsWith('/api')) return 4000;
  if (urlPath === '/portal' || urlPath.startsWith('/portal/')) return 3001;
  return 3002;
}

function forwardWithRetry(req, res, targetPort, bodyBuffer, attempt = 0) {
  const urlPath = req.url || '/';
  const headers = { ...req.headers, host: `127.0.0.1:${targetPort}` };

  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: targetPort,
      path: urlPath,
      method: req.method,
      headers,
      agent,
    },
    (proxyRes) => {
      if (!res.headersSent) {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      }
      proxyRes.pipe(res);
    },
  );

  proxyReq.on('error', (err) => {
    if (err.code === 'ECONNREFUSED' && attempt < 15 && !res.writableEnded) {
      setTimeout(
        () => forwardWithRetry(req, res, targetPort, bodyBuffer, attempt + 1),
        500,
      ).unref();
      return;
    }
    const wantsHtml = (req.headers.accept || '').includes('text/html');
    if (!res.headersSent) {
      res.writeHead(503, {
        'Content-Type': wantsHtml ? 'text/html; charset=utf-8' : 'application/json',
        'Retry-After': '2',
      });
    }
    if (!res.writableEnded) {
      if (wantsHtml) {
        res.end(
          `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="2"><title>Hibret Starting...</title></head><body style="font-family:sans-serif;display:grid;place-items:center;min-height:100vh;background:#f4f7fc;color:#0e1a30"><div style="text-align:center"><h2>Hibret Software Solutions</h2><p>Starting service (port ${targetPort})... refreshing automatically.</p></div></body></html>`,
        );
      } else {
        res.end(
          JSON.stringify({
            message: `Service on port ${targetPort} warming up, please retry.`,
          }),
        );
      }
    }
  });

  if (bodyBuffer.length > 0) {
    proxyReq.write(bodyBuffer);
  }
  proxyReq.end();
}

const gateway = http.createServer((req, res) => {
  const urlPath = req.url || '/';
  if (urlPath === '/_status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ root, nextBin, services: serviceStatus }, null, 2));
    return;
  }

  const targetPort = targetPortFor(urlPath);
  const chunks = [];

  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    forwardWithRetry(req, res, targetPort, Buffer.concat(chunks), 0);
  });
  req.on('error', () => {
    if (!res.writableEnded) res.end();
  });
});

gateway.listen(publicPort, '0.0.0.0', () => {
  console.log(
    `[gateway] Routing public port ${publicPort} -> web(3002), portal(3001), api(4000), portal-api(4100)`,
  );
});
