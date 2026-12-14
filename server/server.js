const app = require('./app');
const config = require('./config/env');
const { connectDB } = require('./config/db');

async function startServer() {
  try {
    await connectDB();
    app.listen(config.port, '0.0.0.0', () => {
      console.log(`[SERVER] MessMate API listening on 0.0.0.0:${config.port} (${config.nodeEnv})`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
