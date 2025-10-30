import { connectDB } from './config/db';
import { env } from './config/env';
import app from './app';
import { ensureDefaultAdmin } from './seed/ensureAdmin';

async function start() {
  await connectDB();
  await ensureDefaultAdmin();
  app.listen(env.PORT, () => {
    console.log(`[server] Listening on http://localhost:${env.PORT}`);
  });
}

start().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
