import type { Request, Response } from 'express';
import { registerUser, loginUser, getMe } from './auth.service';
import type { RegisterRequestDTO, ApiResponse, AuthResponseDTO } from '@flowboard/shared';
import { User } from '../../models/user.model';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';

const MSG = 'EMAIL_ALREADY_EXISTS';

export async function register(
  req: Request<{}, {}, RegisterRequestDTO>,
  res: Response<ApiResponse<null>>
) {
  try {
    await registerUser(req.body);

    res.status(201).json({
      success: true,
      data: null,
    });
  } catch (error: any) {
    console.log(error);
    if (error.message === MSG) {
      return res.status(409).json({
        success: false,
        error: {
          code: MSG,
          message: 'Email is already in use',
        },
      });
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong',
      },
    });
  }
}

export async function login(
  req: Request,
  res: Response<ApiResponse<AuthResponseDTO<User>>>
) {
  try {
    const { email, password } = req.body;

    const data = await loginUser(email, password);

    res.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.log(error);
    if (error.message === 'INVALID_CREDENTIALS') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong',
      },
    });
  }
}

export async function me(req: AuthenticatedRequest, res: Response) {
  const user = await getMe(req.user?.userId!);

  res.json({ success: true, data: user });
}
