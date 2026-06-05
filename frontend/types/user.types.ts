export type UserRole = 'ADMIN' | 'STUDENT' | 'TEACHER';
export type NotificationChannel = 'EMAIL' | 'SMS' | 'PUSH';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  deviceToken?: string | null;
  createdAt: string;
  preferences: NotificationChannel[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'TEACHER';
  phone?: string;
  deviceToken?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
