import type { Request, Response } from 'express';
import { registerUser, loginUser, getMe } from './auth.service';
import type { RegisterRequestDTO, ApiResponse, AuthResponseDTO } from '@flowboard/shared';
import { User } from '../../models/user.model';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/async-handler';
import type { RegisterRequest, LoginRequest } from '../../validation';

export const register = asyncHandler(async (
  req: Request<{}, {}, RegisterRequest>,
  res: Response<ApiResponse<null>>
) => {
  const { email, name, password } = req.body;
  
  await registerUser({
    email,
    name,
    password,
  });

  res.status(201).json({
    success: true,
    data: null,
  });
});

export const login = asyncHandler(async (
  req: Request<{}, {}, LoginRequest>,
  res: Response<ApiResponse<AuthResponseDTO<User>>>
) => {
  const { email, password } = req.body;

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
