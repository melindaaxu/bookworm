import { defineConfig } from '@playwright/test';

const apiPort = '3101';
const baseURL = 'http://127.0.0.1:5174';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL },
  webServer: [
    {
      command: 'node index.js',
      cwd: './server',
      url: `http://localhost:${apiPort}/api/me`,
      env: {
        BOOKWORM_API_PORT: apiPort,
        DB_FILE: ':memory:',
        JWT_SECRET: 'bookworm-e2e-only',
      },
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
      url: baseURL,
      env: { BOOKWORM_API_PORT: apiPort },
    },
  ],
});
