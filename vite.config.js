import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => {
  const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
  const ghPagesBase = repoName
    ? repoName.endsWith('.github.io')
      ? '/'
      : `/${repoName}/`
    : './';

  return {
    plugins: [react(), tailwindcss()],
    base: command === 'serve' ? '/' : process.env.VITE_BASE_PATH || ghPagesBase,
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            charts: ['recharts'],
            icons: ['lucide-react'],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
    },
  };
});
