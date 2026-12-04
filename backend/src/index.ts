import { createApp } from './app.js';
import { env } from './config/env.js';
import { runMigrations } from './db/migrate.js';
import { ensureDemoUserSeeded } from './db/seed.js';

async function bootstrap() {
  const app = createApp();

  try {
    await runMigrations();
    await ensureDemoUserSeeded();
    console.log('Database schema verified and demo dataset ready.');
  } catch (error) {
    console.warn(
      'Database initialization skipped or failed (verify DATABASE_URL in backend/.env):',
      error instanceof Error ? error.message : error
    );
  }

  app.listen(env.port, () => {
    console.log(`Soul Sync API server listening on http://localhost:${env.port}`);
  });
}

bootstrap();
