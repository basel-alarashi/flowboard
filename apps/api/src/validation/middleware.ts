import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../types/errors';

/**
 * Type for validation sources
 */
export type ValidationSource = 'body' | 'params' | 'query';

/**
 * Formatted validation error details
 */
export interface ValidationErrorDetail {
  field: string;
  message: string;
  value?: any;
}

/**
 * Parse Zod validation errors into a consistent format
 */
export const parseZodError = (error: ZodError): Record<string, string> => {
  const details: Record<string, string> = {};

  error.issues.forEach((issue) => {
    const field = issue.path.join('.');
    details[field] = issue.message;
  });

  return details;
};

/**
 * Validate request body against a Zod schema
 * Throws ValidationError if validation fails
 */
export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = parseZodError(error);
        next(new ValidationError('Request validation failed', details));
      } else {
        next(error);
      }
    }
  };
};

/**
 * Validate request params against a Zod schema
 */
export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.params);
      req.params = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = parseZodError(error);
        next(new ValidationError('Invalid URL parameters', details));
      } else {
        next(error);
      }
    }
  };
};

/**
 * Validate request query string against a Zod schema
 */
export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.query);
      req.query = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = parseZodError(error);
        next(new ValidationError('Invalid query parameters', details));
      } else {
        next(error);
      }
    }
  };
};

/**
 * Generic validation middleware factory
 * Validates a specific part of the request (body, params, or query)
 */
export const validate = (schema: ZodSchema, source: ValidationSource = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const sourceData = req[source];
      const validatedData = schema.parse(sourceData);
      (req as any)[source] = validatedData;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = parseZodError(error);
        const sourceLabel = source === 'body' ? 'Request body' : source === 'params' ? 'URL parameters' : 'Query parameters';
        next(new ValidationError(`${sourceLabel} validation failed`, details));
      } else {
        next(error);
      }
    }
  };
};

/**
 * Validate multiple parts of the request
 * Example: validate({ body: AuthSchemas.login })
 */
export const validateMultiple = (validators: Partial<Record<ValidationSource, ZodSchema>>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: Record<string, unknown> = {};

    try {
      // Validate body if schema provided
      if (validators.body) {
        try {
          req.body = validators.body.parse(req.body);
        } catch (error) {
          if (error instanceof ZodError) {
            errors.body = parseZodError(error);
          }
        }
      }

      // Validate params if schema provided
      if (validators.params) {
        try {
          const validatedParams = validators.params.parse(req.params);
          req.params = validatedParams as any;
        } catch (error) {
          if (error instanceof ZodError) {
            errors.params = parseZodError(error);
          }
        }
      }

      // Validate query if schema provided
      if (validators.query) {
        try {
          const validatedQuery = validators.query.parse(req.query);
          req.query = validatedQuery as any;
        } catch (error) {
          if (error instanceof ZodError) {
            errors.query = parseZodError(error);
          }
        }
      }

      // If any validation errors, throw
      if (Object.keys(errors).length > 0) {
        next(new ValidationError('Request validation failed', errors));
      } else {
        next();
      }
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Schema composition helper for combining multiple schemas
 * Note: For combining object schemas, use z.object().merge() instead
 */
export const composeSchemas = (...schemas: ZodSchema[]) => {
  // Return the first schema - for combining use z.object().merge() pattern
  return schemas[0];
};
