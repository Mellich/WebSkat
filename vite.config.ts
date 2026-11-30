import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { configDefaults, defineConfig } from 'vitest/config';

// The app version comes from package.json (docs/dev/versioning.md); src/ui/version.ts reads it.
// WEBSKAT_VERSION_SUFFIX=<label> marks an unreleased dev build as X.Y.Z-<label>; npm run
// publish:pages:dev sets the label to the branch name (scripts/dev-version-label.mjs).
const label = process.env.WEBSKAT_VERSION_SUFFIX ?? '';
const suffix = label === '' ? '' : `-${label}`;
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(`${pkg.version}${suffix}`),
  },
  test: {
    environment: 'node',
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
});
