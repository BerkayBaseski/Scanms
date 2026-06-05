import prisma from '../database/prisma';
import { UserRole } from '../../domain/interfaces/IUser';

/**
 * UserRepository - Infrastructure Layer
 * Handles all database operations related to User entities.
 * Uses Prisma ORM for parameterized queries (SQL injection prevention).
 */
export class UserRepository {
  async findAll() {
    return prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        deviceToken: true,
        createdAt: true,
        preferences: {
          select: { channel: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        preferences: true,
      },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: {
        preferences: true,
      },
    });
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    phone?: string;
    deviceToken?: string;
  }) {
    return prisma.user.create({
      data,
      include: {
        preferences: true,
      },
    });
  }

  async updatePreferences(userId: number, channels: ('EMAIL' | 'SMS' | 'PUSH')[]) {
    // Delete existing preferences and recreate
    await prisma.notificationPreference.deleteMany({
      where: { userId },
    });

    if (channels.length > 0) {
      await prisma.notificationPreference.createMany({
        data: channels.map((channel) => ({ userId, channel })),
      });
    }

    return prisma.user.findUnique({
      where: { id: userId },
      include: { preferences: true },
    });
  }

  async update(id: number, data: {
    name?: string;
    email?: string;
    role?: UserRole;
    phone?: string | null;
    deviceToken?: string | null;
    passwordHash?: string;
  }) {
    return prisma.user.update({
      where: { id },
      data,
      include: {
        preferences: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.user.delete({
      where: { id },
    });
  }

  async findObservers() {
    // Returns all users who are Observers (STUDENT or TEACHER)
    return prisma.user.findMany({
      where: {
        role: { in: ['STUDENT', 'TEACHER'] },
      },
      include: {
        preferences: true,
      },
    });
  }
}
