import { Request, Response, NextFunction } from 'express';
import { RateLimitError } from '../types/errors';

/**
 * In-memory store for rate limiting
 * In production, use Redis for distributed systems
 */
interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const store: RateLimitStore = {};

/**
 * Configuration for rate limiting
 */
export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  keyGenerator?: (req: Request) => string; // Custom key generator
  skip?: (req: Request) => boolean; // Skip rate limiting for certain requests
  message?: string; // Custom error message
}

/**
 * Default rate limit configurations for different scenarios
 */
export const RateLimitPresets = {
  // Strict: 5 requests per minute
  strict: {
    windowMs: 60 * 1000,
    maxRequests: 5,
  },
  // Normal: 30 requests per minute
  normal: {
    windowMs: 60 * 1000,
    maxRequests: 30,
  },
  // Relaxed: 100 requests per minute
  relaxed: {
    windowMs: 60 * 1000,
    maxRequests: 100,
  },
  // Auth endpoints: 10 requests per 15 minutes (prevent brute force)
  auth: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
  },
  // API endpoints: 50 requests per minute
  api: {
    windowMs: 60 * 1000,
    maxRequests: 50,
  },
};

/**
 * Generate default rate limit key from IP and pathname
 */
const defaultKeyGenerator = (req: Request): string => {
  const ip = req.ip || req.connection?.remoteAddress || 'unknown';
  const userId = (req as any).user?.userId || '';
  return `${ip}:${userId}:${req.path}`;
};

/**
 * Rate limiting middleware
 * Prevents abuse by limiting requests per IP/user
 */
export const rateLimit = (config: RateLimitConfig) => {
  const {
    windowMs,
    maxRequests,
    keyGenerator = defaultKeyGenerator,
    skip,
    message = 'Too many requests, please try again later',
  } = config;

  return (req: Request, res: Response, next: NextFunction) => {
    // Check if should skip rate limiting
    if (skip && skip(req)) {
      return next();
    }

    const key = keyGenerator(req);
    const now = Date.now();

    // Clean up expired entries
    if (store[key] && now > store[key].resetTime) {
      delete store[key];
    }

    // Initialize or increment counter
    if (!store[key]) {
      store[key] = {
        count: 1,
        resetTime: now + windowMs,
      };
    } else {
      store[key].count++;
    }

    // Check if limit exceeded
    if (store[key].count > maxRequests) {
      const resetTime = Math.ceil((store[key].resetTime - now) / 1000);
      const error = new RateLimitError(message);
      res.set('Retry-After', resetTime.toString());
      return next(error);
    }

    // Add rate limit info to response headers
    res.set('X-RateLimit-Limit', maxRequests.toString());
    res.set('X-RateLimit-Remaining', (maxRequests - store[key].count).toString());
    res.set('X-RateLimit-Reset', store[key].resetTime.toString());

    next();
  };
};

/**
 * Clean up old entries from store periodically
 * Prevents memory leaks
 */
export const startRateLimitCleanup = (intervalMs: number = 60000) => {
  setInterval(() => {
    const now = Date.now();
    let cleaned = 0;

    for (const key in store) {
      if (now > store[key].resetTime) {
        delete store[key];
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`[RateLimit] Cleaned ${cleaned} expired entries`);
    }
  }, intervalMs);
};

/**
 * Reset rate limit for a specific key (useful for testing)
 */
export const resetRateLimit = (key: string) => {
  delete store[key];
};

/**
 * Reset all rate limits (useful for testing)
 */
export const resetAllRateLimits = () => {
  Object.keys(store).forEach((key) => {
    delete store[key];
  });
};

/**
 * Get rate limit status for a key
 */
export const getRateLimitStatus = (key: string) => {
  const now = Date.now();
  const entry = store[key];

  if (!entry) {
    return null;
  }

  if (now > entry.resetTime) {
    delete store[key];
    return null;
  }

  return {
    count: entry.count,
    limit: entry.count, // This would need to be tracked separately
    remaining: entry.count, // This would need to be tracked separately
    resetTime: entry.resetTime,
    resetIn: Math.ceil((entry.resetTime - now) / 1000),
  };
};
