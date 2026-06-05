import prisma from '../database/prisma';

/**
 * NotificationRepository - Infrastructure Layer
 * Handles all database operations related to Notification and SystemLog entities.
 */
export class NotificationRepository {
  async findByUserId(userId: number) {
    return prisma.notification.findMany({
      where: { userId },
      include: {
        announcement: {
          select: { id: true, title: true, type: true, publishedAt: true },
        },
      },
      orderBy: { sentAt: 'desc' },
    });
  }

  async markAsRead(id: number, userId: number) {
    return (prisma.notification as any).updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: number) {
    return (prisma.notification as any).updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          announcement: {
            select: { id: true, title: true, type: true },
          },
        },
        orderBy: { sentAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count(),
    ]);

    return { notifications, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findSystemLogs(page = 1, limit = 50, level?: string) {
    const skip = (page - 1) * limit;
    const where = level && level !== 'ALL' ? { level: level as any } : {};

    const [logs, total, infoCount, warnCount, errorCount] = await Promise.all([
      prisma.systemLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.systemLog.count({ where }),
      prisma.systemLog.count({ where: { level: 'INFO' } }),
      prisma.systemLog.count({ where: { level: 'WARN' } }),
      prisma.systemLog.count({ where: { level: 'ERROR' } }),
    ]);

    return { 
      logs, 
      total, 
      page, 
      limit, 
      totalPages: Math.ceil(total / limit),
      counts: {
        INFO: infoCount,
        WARN: warnCount,
        ERROR: errorCount
      }
    };
  }
}
