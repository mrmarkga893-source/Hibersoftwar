import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const root = process.cwd();
const nextBin = resolve(root, 'node_modules/next/dist/bin/next');
const webPort = process.env.PORT || '3000';

const services = [
  {
    name: 'api',
    cwd: resolve(root, 'apps/website/backend'),
    args: ['--max-old-space-size=96', 'dist/main.js'],
    env: { ...process.env, HOST: process.env.HOST || '0.0.0.0' },
  },
  {
    name: 'portal-api',
    cwd: resolve(root, 'apps/portal/backend'),
    args: ['--max-old-space-size=96', 'dist/main.js'],
    env: { ...process.env, HOST: process.env.HOST || '0.0.0.0' },
  },
  {
    name: 'web',
    cwd: resolve(root, 'apps/website/frontend'),
    args: ['--max-old-space-size=128', nextBin, 'start', '-H', '0.0.0.0', '-p', webPort],
    env: { ...process.env },
  },
  {
    name: 'portal',
    cwd: resolve(root, 'apps/portal/frontend'),
    args: ['--max-old-space-size=128', nextBin, 'start', '-H', '0.0.0.0', '-p', '3001'],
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
