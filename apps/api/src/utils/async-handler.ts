import { Request, Response, NextFunction } from 'express';

/**
 * Async route wrapper to handle promise rejections
 * Wraps route handlers and passes errors to error middleware
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Convenience wrapper for express.Router().get/post/put/delete/patch
 */
export const createAsyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => asyncHandler(fn);
