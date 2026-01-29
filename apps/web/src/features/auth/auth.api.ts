import { api } from '../../services/auth.api';
import type { LoginRequestDTO } from '@flowboard/shared';

export async function login(payload: LoginRequestDTO) {
    return api.post('/auth/login', payload);
}

export async function getMe() {
    return api.get('/auth/me');
}

export async function logout() {
    return api.post('/auth/logout');
}