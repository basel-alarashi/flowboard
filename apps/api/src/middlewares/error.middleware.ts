import {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from 'express';
import { isAppError, isError } from '../types/errors';
import { Logger } from '../utils/logger';

/**
 * Global error handling middleware
 * Should be used as the last middleware in the Express app
 */
export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log the error
  Logger.error({
    message: 'Unhandled error',
    error: isError(error) ? error.message : String(error),
    stack: isError(error) ? error.stack : undefined,
    method: req.method,
    path: req.path,
    statusCode: isAppError(error) ? error.statusCode : 500,
  });

  // Handle operational errors (AppError)
  if (isAppError(error)) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.toJSON(),
    });
  }

  // Handle JSON parse errors
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Invalid JSON in request body',
      },
    });
  }

  // Handle programming errors (non-operational)
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      ...(process.env.NODE_ENV === 'development' && {
        details: isError(error) ? error.message : String(error),
      }),
    },
  });
};

/**
 * 404 Not Found handler
 * Should be used before error handler
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
};
