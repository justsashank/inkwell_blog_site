import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
<<<<<<< HEAD
export default defineConfig({ plugins: [react()], server: { port: 5173 }, test: { environment: 'jsdom' } });
=======
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  envDir: '..',
  resolve: {
    alias: [
      {
        find: /^@inkwell\/shared$/,
        replacement: fileURLToPath(new URL('../shared/src/index.ts', import.meta.url)),
      },
    ],
  },
  server: { port: 5173 },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] },
});
>>>>>>> 5fff9de (Update existing project files)
