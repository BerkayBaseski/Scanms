import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import logger from '../../infrastructure/logger/Logger';

/**
 * errorHandler - Global Error Handling Middleware (Presentation Layer)
 * Catches all errors propagated via next(err) or unhandled promise rejections.
 * Returns consistent JSON error responses.
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  logger.error(`ErrorHandler: ${err.message} - ${req.method} ${req.path}`);

  // Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Known business logic errors
  if (
    err.message.includes('not found') ||
    err.message.includes('already registered') ||
    err.message.includes('already published') ||
    err.message.includes('Cannot update') ||
    err.message.includes('Cannot delete') ||
    err.message.includes('Invalid email or password') ||
    err.message.includes('Administrators cannot')
  ) {
    const statusCode = err.message.includes('not found') ? 404 :
                       err.message.includes('Invalid email or password') ? 401 : 400;

    res.status(statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  // Generic server error
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
};
