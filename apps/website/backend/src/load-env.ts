import { config } from 'dotenv';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Load apps/website/backend/.env first, then the shared root .env.
// Existing values are kept, so a local file can override the root file.
for (const file of [
  resolve(process.cwd(), '.env'),
  resolve(process.cwd(), '../../.env'),
  resolve(process.cwd(), '../../../.env'),
]) {
  if (existsSync(file)) {
    config({ path: file });
  }
}
