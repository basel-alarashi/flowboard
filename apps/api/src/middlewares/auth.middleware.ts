import { Request, Response, NextFunction } from 'express';
import type { UserRole } from '@flowboard/shared';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../types/errors';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: UserRole;
  };
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new UnauthorizedError('Missing authorization header');
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, ACCESS_SECRET) as {
      userId: string;
      role: UserRole;
    };

    req.user = payload;
    next();
  } catch {
    throw new UnauthorizedError('Token is invalid or expired');
  }
}
