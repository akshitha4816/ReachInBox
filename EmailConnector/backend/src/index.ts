import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pino from 'pino';
import imapService from './services/imapService';
import elasticService from './services/elasticService';
import ragService from './services/ragService';
import emailRoutes from './routes/emailRoutes';
import accountRoutes from './routes/accountRoutes';

// Load environment variables
dotenv.config();

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/emails', emailRoutes);
app.use('/account', accountRoutes);

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const elasticHealth = await elasticService.healthCheck();
    const qdrantHealth = await ragService.healthCheck();
    
    const status = elasticHealth && qdrantHealth ? 'healthy' : 'degraded';
    
    res.json({
      status,
      services: {
        elasticsearch: elasticHealth ? 'up' : 'down',
        qdrant: qdrantHealth ? 'up' : 'down',
        imap: 'up',
      },
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'ReachInbox API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      emails: '/emails',
      search: '/emails/search',
      account: '/account',
    },
  });
});

async function startServer() {
  try {
    logger.info('Initializing services...');
    
    // Initialize Elasticsearch
    await elasticService.initialize();
    logger.info('✅ Elasticsearch initialized');
    
    // Initialize Qdrant
    await ragService.initialize();
    logger.info('✅ Qdrant initialized');
    
    // Start HTTP server first
    app.listen(PORT, () => {
      logger.info(`🚀 Backend running on port ${PORT}`);
      logger.info(`📧 Health check: http://localhost:${PORT}/health`);
    });
    
    // Connect to IMAP and start syncing (non-blocking)
    if (process.env.IMAP_USER && process.env.IMAP_PASSWORD) {
      logger.info('Starting IMAP connection...');
      imapService.connect()
        .then(() => {
          logger.info('✅ IMAP connected');
          return imapService.syncInitialEmails();
        })
        .then(() => {
          logger.info('✅ Initial email sync completed');
          return imapService.startIdle();
        })
        .then(() => {
          logger.info('✅ IMAP IDLE mode started');
        })
        .catch((err) => {
          logger.error({ error: err }, '⚠️ IMAP connection failed - server will continue without email sync');
          logger.info('You can manually trigger sync via POST /account/sync');
        });
    } else {
      logger.warn('⚠️ IMAP credentials not configured - email sync disabled');
      logger.info('Configure IMAP_USER and IMAP_PASSWORD in .env file');
    }
  } catch (err: any) {
    logger.error({ error: err }, 'Failed to start server');
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  await imapService.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully...');
  await imapService.disconnect();
  process.exit(0);
});

startServer();
