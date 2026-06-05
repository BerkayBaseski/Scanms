import prisma from '../database/prisma';
import { AnnouncementType, AnnouncementStatus } from '../../domain/interfaces/IAnnouncement';
import { UserRole } from '../../domain/interfaces/IUser';

/**
 * AnnouncementRepository - Infrastructure Layer
 * Handles all database operations related to Announcement entities.
 */
export class AnnouncementRepository {
  async findAll(status?: AnnouncementStatus, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const where = status ? { status } : {};

    const [announcements, total] = await Promise.all([
      prisma.announcement.findMany({
        where,
        include: {
          createdBy: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.announcement.count({ where }),
    ]);

    return { announcements, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: number) {
    return prisma.announcement.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
        notifications: {
          select: { id: true, userId: true, channel: true, status: true, sentAt: true },
        },
      },
    });
  }

  async create(data: {
    title: string;
    description: string;
    type: AnnouncementType;
    extraData?: Record<string, unknown>;
    affectedRoles: UserRole[];
    createdById: number;
    channels?: string[];
  }) {
    return prisma.announcement.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        extraData: data.extraData as any,
        affectedRoles: data.affectedRoles,
        createdById: data.createdById,
        status: 'DRAFT',
        channels: data.channels as any,
      } as any,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async update(id: number, data: {
    title?: string;
    description?: string;
    extraData?: Record<string, unknown>;
    status?: string;
    channels?: string[];
  }) {
    const updateData: any = { ...data };
    return prisma.announcement.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async publish(id: number, channels?: string[]) {
    return prisma.announcement.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        channels: channels as any,
      } as any,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async delete(id: number) {
    return prisma.announcement.delete({
      where: { id },
    });
  }
}
