// BUSINESS LOGIC ONLY (NO req, res)
import type { RegisterRequestDTO } from '@flowboard/shared';
import { User } from '../../models/user.model';
import { hashPassword, comparePasswords } from '../../utils/password';
import { signAccessToken, signRefreshToken } from '../../utils/jwt';
import { UnauthorizedError, ConflictError } from '../../types/errors';

export async function loginUser(email: string, password: string) {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isValid = await comparePasswords(password, user.passwordHash);

  if (!isValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  user.passwordHash = '';

  return {
    user,
    accessToken: signAccessToken({ userId: user.id, role: user.role }),
    refreshToken: signRefreshToken({ userId: user.id }),
  };
}

export async function registerUser(input: RegisterRequestDTO) {
  const { email, name, password } = input;
  const existingUser = await User.findOne({ where: { email } });

  if (existingUser) {
    throw new ConflictError('Email is already in use', 'EMAIL_ALREADY_EXISTS');
  }

  const passwordHash = await hashPassword(password);

  const user = await User.create({
    email,
    name,
    passwordHash,
  });

  return user;
}

export async function getMe(id: string) {
  const user = await User.findOne({ where: { id } });

  return user;
}
