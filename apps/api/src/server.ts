import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import { sequelize } from './config/database';
import routes from './routes';
import test from './routes/test.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { Logger } from './utils/logger';
import './models';

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Trust proxy
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/', routes);
app.use('/test', test);

// 404 handler (must be before error handler)
app.use(notFoundHandler);

// Global error handling middleware (must be last)
app.use(errorHandler);

// Global error handlers for uncaught exceptions
process.on('unhandledRejection', (reason: unknown) => {
  Logger.error({
    message: 'Unhandled Promise Rejection',
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  Logger.error({
    message: 'Uncaught Exception',
    error: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

async function startServer() {
  try {
    await sequelize.authenticate();
    Logger.info({ message: 'Database connected' });
    await sequelize.sync({ force: false });
    Logger.info({ message: 'Database synchronized' });

    app.listen(PORT, () => {
      Logger.info({ message: `Server running on port ${PORT}`, port: PORT });
    });
  } catch (error) {
    Logger.error({
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
}

startServer();