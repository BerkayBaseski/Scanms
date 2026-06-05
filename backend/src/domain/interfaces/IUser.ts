/**
 * IUser - Domain Interface (Domain Layer)
 * Defines the contract for a User entity in the domain model.
 */
export interface IUser {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string | null;
  deviceToken?: string | null;
  createdAt: Date;
}

export type UserRole = 'ADMIN' | 'STUDENT' | 'TEACHER';

export interface IUserPublic {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  deviceToken?: string | null;
  createdAt: Date;
}
