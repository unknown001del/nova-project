import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const hmrHost = process.env.VITE_HMR_HOST || 'localhost';
  const usePolling = (process.env.VITE_USE_POLLING || 'false') === 'true';
  const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
  const customBase = process.env.VITE_BASE_PATH || process.env.BASE_PATH;
  const defaultBase = mode === 'production' && repoName ? `/${repoName}/` : '/';

  return {
    base: customBase || defaultBase,
    plugins: [react()],
    server: {
      host: true,
      port: Number(process.env.PORT) || 5173,
      strictPort: false,
      hmr: {
        host: hmrHost,
        protocol: 'ws'
      },
      watch: {
        usePolling
      }
    },
    preview: {
      host: '0.0.0.0',
      port: Number(process.env.PREVIEW_PORT) || 4173,
      strictPort: false
    }
  };
});
