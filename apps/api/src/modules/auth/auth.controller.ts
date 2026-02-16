import type { Request, Response } from 'express';
import { registerUser, loginUser, getMe } from './auth.service';
import type { RegisterRequestDTO, ApiResponse, AuthResponseDTO } from '@flowboard/shared';
import { User } from '../../models/user.model';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/async-handler';

export const register = asyncHandler(async (
  req: Request<{}, {}, RegisterRequestDTO>,
  res: Response<ApiResponse<null>>
) => {
  await registerUser(req.body);

  res.status(201).json({
    success: true,
    data: null,
  });
});

export const login = asyncHandler(async (
  req: Request,
  res: Response<ApiResponse<AuthResponseDTO<User>>>
) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const data = await loginUser(email, password);

  res.json({
    success: true,
    data,
  });
});

export const me = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const user = await getMe(req.user?.userId!);

  res.json({ success: true, data: user });
});
