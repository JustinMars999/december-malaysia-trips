import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
await build({
  absWorkingDir: project,
  entryPoints: ['worker/index.mjs'],
  outfile: 'dist/server/index.js',
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: 'es2022',
  loader: { '.html': 'text', '.svg': 'text', '.css': 'text', '.js': 'text' },
  logLevel: 'info'
});
const manifest = new URL('../.openai/hosting.json', import.meta.url);
const buildMetadata = new URL('../dist/.openai/', import.meta.url);
await mkdir(buildMetadata, { recursive: true });
await copyFile(manifest, new URL('hosting.json', buildMetadata));
