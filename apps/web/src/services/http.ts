import { tokenStorage } from '../features/auth/auth.storage';

const BASE_URL = import.meta.env.VITE_API_URL;

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = tokenStorage.get();

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json();
    throw error;
  }

  const data = await res.json();

  return data;
}

export const api = {
  get<T>(url: string) {
    return request<T>(url);
  },
  post<T>(url: string, body?: unknown) {
    return request<T>(url, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  put<T>(url: string, body?: unknown) {
    return request<T>(url, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },
  patch<T>(url: string, body?: unknown) {
    return request<T>(url, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  delete<T>(url: string) {
    return request<T>(url, { method: 'DELETE' });
  },
};
