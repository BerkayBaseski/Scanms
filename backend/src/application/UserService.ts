import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UserRepository } from '../infrastructure/repositories/UserRepository';
import logger from '../infrastructure/logger/Logger';
import { UserRole } from '../domain/interfaces/IUser';

// Zod validation schemas
export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address').max(150),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['STUDENT', 'TEACHER'], {
    errorMap: () => ({ message: 'Role must be STUDENT or TEACHER' }),
  }),
  phone: z.string().optional(),
  deviceToken: z.string().optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const UpdatePreferencesSchema = z.object({
  channels: z
    .array(z.enum(['EMAIL', 'SMS', 'PUSH']))
    .min(1, 'At least one notification channel must be selected'),
});

export const AdminUpdateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
  email: z.string().email('Invalid email address').max(150).optional(),
  role: z.enum(['ADMIN', 'STUDENT', 'TEACHER']).optional(),
  phone: z.string().optional().nullable(),
  deviceToken: z.string().optional().nullable(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
});

export const UserUpdateSelfSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
  email: z.string().email('Invalid email address').max(150).optional(),
  phone: z.string().optional().nullable(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
});

/**
 * UserService - Application Layer
 * Orchestrates user management use cases:
 * - Registration with bcrypt password hashing
 * - Login with JWT token generation
 * - Profile retrieval
 * - Notification preference management
 * - User deletion (admin)
 */
export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(input: z.infer<typeof RegisterSchema>) {
    const validated = RegisterSchema.parse(input);

    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(validated.email);
    if (existingUser) {
      throw new Error('Email address is already registered');
    }

    // Hash password with bcrypt (cost factor 10)
    const passwordHash = await bcrypt.hash(validated.password, 10);

    const user = await this.userRepository.create({
      name: validated.name,
      email: validated.email,
      passwordHash,
      role: validated.role as UserRole,
      phone: validated.phone,
      deviceToken: validated.deviceToken,
    });

    logger.info(`UserService: New user registered - ${user.email} (${user.role})`);

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async login(input: z.infer<typeof LoginSchema>) {
    const validated = LoginSchema.parse(input);

    const user = await this.userRepository.findByEmail(validated.email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    logger.info(`UserService: User logged in - ${user.email} (${user.role})`);

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async getById(id: number) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return this.sanitizeUser(user);
  }

  async getAllUsers() {
    const users = await this.userRepository.findAll();
    return (users as {
      id: number;
      name: string;
      email: string;
      role: string;
      phone: string | null;
      deviceToken: string | null;
      createdAt: Date;
      preferences: { channel: string }[];
    }[]).map((u) => this.sanitizeUser(u));
  }

  async updatePreferences(userId: number, channels: ('EMAIL' | 'SMS' | 'PUSH')[]) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.role === 'ADMIN') {
      throw new Error('Administrators cannot have notification preferences');
    }

    const updatedUser = await this.userRepository.updatePreferences(userId, channels);
    logger.info(`UserService: Notification preferences updated for user ${user.email}: [${channels.join(', ')}]`);

    return this.sanitizeUser(updatedUser!);
  }

  async deleteUser(id: number) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    await this.userRepository.delete(id);
    logger.info(`UserService: User deleted - ${user.email}`);
  }

  async updateUser(id: number, input: z.infer<typeof AdminUpdateUserSchema>) {
    const validated = AdminUpdateUserSchema.parse(input);

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // If updating email, check if it's already in use by someone else
    if (validated.email && validated.email !== user.email) {
      const existing = await this.userRepository.findByEmail(validated.email);
      if (existing) {
        throw new Error('Email address is already in use by another user');
      }
    }

    const updateData: any = {
      name: validated.name,
      email: validated.email,
      role: validated.role as UserRole | undefined,
      phone: validated.phone,
      deviceToken: validated.deviceToken,
    };

    if (validated.password) {
      updateData.passwordHash = await bcrypt.hash(validated.password, 10);
    }

    const updated = await this.userRepository.update(id, updateData);

    logger.info(`UserService: User updated by Admin - ID: ${id}, Email: ${updated.email}`);
    return this.sanitizeUser(updated);
  }

  async updateSelf(id: number, input: z.infer<typeof UserUpdateSelfSchema>) {
    const validated = UserUpdateSelfSchema.parse(input);

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // If updating email, check if it's already in use by someone else
    if (validated.email && validated.email !== user.email) {
      const existing = await this.userRepository.findByEmail(validated.email);
      if (existing) {
        throw new Error('Email address is already in use by another user');
      }
    }

    const updateData: any = {
      name: validated.name,
      email: validated.email,
      phone: validated.phone,
    };

    if (validated.password) {
      updateData.passwordHash = await bcrypt.hash(validated.password, 10);
    }

    const updated = await this.userRepository.update(id, updateData);

    logger.info(`UserService: User profile updated by self - ID: ${id}, Email: ${updated.email}`);
    return this.sanitizeUser(updated);
  }

  private generateToken(userId: number, email: string, role: string): string {
    const secret = process.env.JWT_SECRET || 'fallback-secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    return jwt.sign({ userId, email, role }, secret, { expiresIn } as jwt.SignOptions);
  }

  private sanitizeUser(user: {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string | null;
    deviceToken?: string | null;
    createdAt: Date;
    preferences?: { channel: string }[];
  }) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      deviceToken: user.deviceToken,
      createdAt: user.createdAt,
      preferences: user.preferences?.map((p) => p.channel) || [],
    };
  }
}
