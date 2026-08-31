import { defineConfig } from 'vite';
import { devtools } from '@tanstack/devtools-vite';

import { tanstackStart } from '@tanstack/react-start/plugin/vite';

import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { nitro } from 'nitro/vite';

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  optimizeDeps: {
    // Vite uses `parent > nested-dependency` for nested CommonJS dependencies.
    include: [
      '@tanstack/react-form-start > @tanstack/react-form > @tanstack/react-store > use-sync-external-store/shim/with-selector',
      '@base-ui/react > @base-ui/utils > use-sync-external-store/shim/with-selector',
    ],
  },
  plugins: [
    devtools(),
    nitro({ traceDeps: ['react'], rollupConfig: { external: [/^@sentry\//] } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
});

export default config;
