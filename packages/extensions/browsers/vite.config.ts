import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const ENTRY = process.env.ENTRY ?? 'content';
const OUT = resolve(__dirname, '.build');

const entries: Record<string, [string, string]> = {
  content: ['src/content/index.ts', 'GoogleDocsCompanionContent'],
  background: ['src/background/index.ts', 'GoogleDocsCompanionBackground'],
};

export default defineConfig(() => {
  const selected = entries[ENTRY];
  if (!selected) {
    throw new Error(`Unknown extension entry: ${ENTRY}`);
  }
  const [entry, name] = selected;
  return {
    build: {
      outDir: resolve(OUT, ENTRY),
      emptyOutDir: true,
      publicDir: false,
      lib: {
        entry: resolve(__dirname, entry),
        formats: ['iife' as const],
        name,
      },
      rollupOptions: { output: { entryFileNames: 'index.js' } },
    },
  };
});
