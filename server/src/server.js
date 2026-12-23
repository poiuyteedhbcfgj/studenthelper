import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { getAllowedOrigins, validateProductionConfig } from './config/runtime.js';
import { ensureSeedData } from './seed/seedRunner.js';
import authRoutes from './routes/authRoutes.js';
import curriculumRoutes from './routes/curriculumRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import collegeRoutes from './routes/collegeRoutes.js';

export function createApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'studenthelper-api',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/curriculum', curriculumRoutes);
  app.use('/api/goals', goalRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/college', collegeRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    const status = err.status || 500;
    const error =
      process.env.NODE_ENV === 'production' && status >= 500
        ? 'Internal server error'
        : err.message || 'Internal server error';
    res.status(status).json({ error });
  });

  return app;
}

const isMainModule = process.argv[1] && process.argv[1].endsWith('server.js');
if (isMainModule) {
  const PORT = process.env.PORT || 5000;
  Promise.resolve()
    .then(() => validateProductionConfig())
    .then(() => connectDB())
    .then(async () => {
      await ensureSeedData();
      const app = createApp();
      app.listen(PORT, () => {
        console.log(`StudentHelper API running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}
