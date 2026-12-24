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
    args: ['--max-old-space-size=96', 'dist/main.js'],
    env: { ...process.env, HOST: '127.0.0.1', API_PORT: '4000' },
  },
  {
    name: 'portal-api',
    cwd: resolve(root, 'apps/portal/backend'),
    args: ['--max-old-space-size=96', 'dist/main.js'],
    env: { ...process.env, HOST: '127.0.0.1', PORTAL_API_PORT: '4100' },
  },
  {
    name: 'web',
    cwd: resolve(root, 'apps/website/frontend'),
    args: ['--max-old-space-size=128', nextBin, 'start', '-H', '127.0.0.1', '-p', '3002'],
    env: { ...process.env, WEBSITE_API_URL: 'http://127.0.0.1:4000' },
  },
  {
    name: 'portal',
    cwd: resolve(root, 'apps/portal/frontend'),
    args: ['--max-old-space-size=128', nextBin, 'start', '-H', '127.0.0.1', '-p', '3001'],
    env: { ...process.env },
  },
];

const children = [];
let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 500).unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

for (const svc of services) {
  const child = spawn(process.execPath, svc.args, {
    cwd: svc.cwd,
    env: svc.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${svc.name}] ${chunk}`);
  });
  child.stderr.on('data', (chunk) => {
    process.stderr.write(`[${svc.name}] ${chunk}`);
  });
  child.on('exit', (code) => {
    if (!shuttingDown && code && code !== 0) {
      console.error(`[${svc.name}] exited with code ${code}`);
      shutdown(code);
    }
  });

  children.push(child);
}

function targetPortFor(urlPath) {
  if (urlPath.startsWith('/api/portal')) return 4100;
  if (urlPath.startsWith('/api')) return 4000;
  if (urlPath === '/portal' || urlPath.startsWith('/portal/')) return 3001;
  return 3002;
}

const gateway = http.createServer((req, res) => {
  const urlPath = req.url || '/';
  const targetPort = targetPortFor(urlPath);
  const headers = { ...req.headers, host: `127.0.0.1:${targetPort}` };

  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: targetPort,
      path: urlPath,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ message: 'Service starting, please retry.' }));
  });

  req.pipe(proxyReq);
});

gateway.listen(publicPort, '0.0.0.0', () => {
  console.log(`[gateway] Routing public port ${publicPort} -> web(3002), portal(3001), api(4000), portal-api(4100)`);
});
