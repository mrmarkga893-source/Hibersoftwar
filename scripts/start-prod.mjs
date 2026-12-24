import { spawn } from 'node:child_process';
import http from 'node:http';
import { resolve } from 'node:path';

const root = process.cwd();
const nextBin = resolve(root, 'node_modules/next/dist/bin/next');
const publicPort = Number(process.env.PORT || 3000);

const services = [
  {
    name: 'api',
    cwd: resolve(root, 'apps/website/backend'),
    args: ['--max-old-space-size=160', 'dist/main.js'],
    env: { ...process.env, HOST: '127.0.0.1', API_PORT: '4000' },
  },
  {
    name: 'portal-api',
    cwd: resolve(root, 'apps/portal/backend'),
    args: ['--max-old-space-size=160', 'dist/main.js'],
    env: { ...process.env, HOST: '127.0.0.1', PORTAL_API_PORT: '4100' },
  },
  {
    name: 'web',
    cwd: resolve(root, 'apps/website/frontend'),
    args: ['--max-old-space-size=192', nextBin, 'start', '-H', '127.0.0.1', '-p', '3002'],
    env: { ...process.env, WEBSITE_API_URL: 'http://127.0.0.1:4000' },
  },
  {
    name: 'portal',
    cwd: resolve(root, 'apps/portal/frontend'),
    args: ['--max-old-space-size=192', nextBin, 'start', '-H', '127.0.0.1', '-p', '3001'],
    env: { ...process.env },
  },
];

const children = new Map();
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
  const child = spawn(process.execPath, svc.args, {
    cwd: svc.cwd,
    env: svc.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  children.set(svc.name, child);

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${svc.name}] ${chunk}`);
  });
  child.stderr.on('data', (chunk) => {
    process.stderr.write(`[${svc.name}] ${chunk}`);
  });
  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    console.error(
      `[${svc.name}] exited (code=${code}, signal=${signal}); restarting in 1s...`,
    );
    setTimeout(() => startService(svc), 1000).unref();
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
  const targetPort = targetPortFor(req.url || '/');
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
