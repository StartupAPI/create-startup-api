/**
 * Syncs the framework's static assets from the installed
 * `@startup-api/cloudflare` package into this project's `public/` directory so
 * Wrangler can upload them. Runs automatically on `npm install` (postinstall).
 *
 * - `public/users/**` is framework-owned and always refreshed to match the
 *   installed package version.
 * - `public/index.html` is seeded once when the package ships one, and never
 *   overwritten. Packages from 0.14.1 on ship none: `/` is served by your
 *   origin.
 */
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

let pkgJsonPath;
try {
  pkgJsonPath = require.resolve('@startup-api/cloudflare/package.json');
} catch {
  console.warn('[sync-assets] @startup-api/cloudflare not installed yet; skipping.');
  process.exit(0);
}

const pkgRoot = dirname(pkgJsonPath);
const srcPublic = join(pkgRoot, 'public');
const destPublic = join(process.cwd(), 'public');

mkdirSync(destPublic, { recursive: true });

// Framework-owned assets: keep in lockstep with the installed package.
cpSync(join(srcPublic, 'users'), join(destPublic, 'users'), { recursive: true });

// Landing page: seed once, never clobber user customizations. The package
// stopped shipping one in 0.14.1, so there may be nothing to copy.
const srcIndex = join(srcPublic, 'index.html');
const destIndex = join(destPublic, 'index.html');
if (existsSync(srcIndex) && !existsSync(destIndex)) {
  cpSync(srcIndex, destIndex);
}

console.log('[sync-assets] Synced framework assets into ./public');
