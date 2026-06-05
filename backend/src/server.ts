import app from './app';
import logger from './infrastructure/logger/Logger';
import prisma from './infrastructure/database/prisma';

const PORT = parseInt(process.env.PORT || '5000', 10);

async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connection established successfully');

    const server = app.listen(PORT, () => {
      logger.info(`SCANMS Backend Server started on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`API Base URL: http://localhost:${PORT}/api`);
      logger.info('Design Patterns: Observer ✓ | Factory ✓ | Singleton (Logger) ✓');
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Database connection closed. Server stopped.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    const err = error as Error;
    logger.error(`Failed to start server: ${err.message}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
