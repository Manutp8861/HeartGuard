import client from './client';

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  age: number;
  sex: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  age: number;
  sex: number;
  google_fit_connected: boolean;
  created_at: string;
}

export const register = async (data: RegisterData) => {
  const res = await client.post('/api/auth/register', data);
  return res.data;
};

export const login = async (data: LoginData) => {
  const res = await client.post('/api/auth/login', data);
  return res.data;
};

export const getMe = async (): Promise<User> => {
  const res = await client.get('/api/auth/me');
  return res.data;
};
