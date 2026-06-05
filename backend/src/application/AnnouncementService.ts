import { z } from 'zod';
import { AnnouncementRepository } from '../infrastructure/repositories/AnnouncementRepository';
import { UserRepository } from '../infrastructure/repositories/UserRepository';
import { AnnouncementFactory } from '../domain/patterns/factory/announcement/AnnouncementFactory';
import { AnnouncementPublisher } from '../domain/patterns/observer/AnnouncementPublisher';
import { StudentObserver } from './observers/StudentObserver';
import { TeacherObserver } from './observers/TeacherObserver';
import { IAnnouncement, AnnouncementType } from '../domain/interfaces/IAnnouncement';
import { IUser } from '../domain/interfaces/IUser';
import logger from '../infrastructure/logger/Logger';

// Zod validation schemas
export const CreateAnnouncementSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['EXAM', 'EVENT', 'FOOD_MENU', 'LIBRARY']),
  extraData: z.record(z.unknown()).optional(),
  channels: z.array(z.enum(['EMAIL', 'SMS', 'PUSH'])).optional(),
});

export const UpdateAnnouncementSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  extraData: z.record(z.unknown()).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  channels: z.array(z.enum(['EMAIL', 'SMS', 'PUSH'])).optional(),
});

/**
 * AnnouncementService - Application Layer
 * Orchestrates announcement use cases:
 * - Create announcements using AnnouncementFactory (Factory Pattern)
 * - Publish announcements triggering AnnouncementPublisher (Observer Pattern)
 * - List and retrieve announcements
 * - Update and delete draft announcements
 */
export class AnnouncementService {
  private announcementRepository: AnnouncementRepository;
  private userRepository: UserRepository;

  constructor() {
    this.announcementRepository = new AnnouncementRepository();
    this.userRepository = new UserRepository();
  }

  async create(input: z.infer<typeof CreateAnnouncementSchema>, createdById: number) {
    const validated = CreateAnnouncementSchema.parse(input);

    // Determine affected roles based on announcement type (from Factory)
    const typeMap: Record<AnnouncementType, string[]> = {
      EXAM: ['STUDENT', 'TEACHER'],
      EVENT: ['STUDENT', 'TEACHER'],
      FOOD_MENU: ['STUDENT'],
      LIBRARY: ['STUDENT', 'TEACHER'],
    };

    const affectedRoles = typeMap[validated.type as AnnouncementType] as ('STUDENT' | 'TEACHER')[];

    // Use AnnouncementFactory to validate the announcement object
    const announcementDomain = AnnouncementFactory.create(validated.type as AnnouncementType, {
      id: 0,
      title: validated.title,
      description: validated.description,
      type: validated.type as AnnouncementType,
      status: 'DRAFT',
      extraData: validated.extraData as Record<string, unknown> | undefined,
      affectedRoles,
      createdById,
      createdAt: new Date(),
    });

    // Persist via repository
    const announcement = await this.announcementRepository.create({
      title: announcementDomain.toJSON().title,
      description: announcementDomain.toJSON().description,
      type: announcementDomain.getType(),
      extraData: validated.extraData as Record<string, unknown> | undefined,
      affectedRoles,
      createdById,
      channels: validated.channels,
    });

    logger.info(`AnnouncementService: Announcement created - ID: ${announcement.id}, Type: ${announcement.type}, Title: "${announcement.title}"`);

    return announcement;
  }

  async publish(id: number, publisherId: number, channels?: string[]) {
    const existing = await this.announcementRepository.findById(id);
    if (!existing) {
      throw new Error('Announcement not found');
    }

    // Verify permission: only creator or ADMIN can publish
    const user = await this.userRepository.findById(publisherId);
    if (!user || (existing.createdById !== publisherId && user.role !== 'ADMIN')) {
      throw new Error('You do not have permission to publish this announcement');
    }

    // Mark as published in database
    const published = await this.announcementRepository.publish(id, channels);

    logger.info(`AnnouncementService: Announcement published - ID: ${id}, Title: "${published.title}" by user ${publisherId}`);

    // Build the IAnnouncement domain object
    const announcement: IAnnouncement = {
      id: published.id,
      title: published.title,
      description: published.description,
      type: published.type as AnnouncementType,
      status: 'PUBLISHED',
      extraData: published.extraData as Record<string, unknown> | null,
      affectedRoles: published.affectedRoles as ('STUDENT' | 'TEACHER')[],
      createdById: published.createdById,
      publishedAt: published.publishedAt,
      createdAt: published.createdAt,
      channels: (published as any).channels || channels || ['EMAIL', 'SMS', 'PUSH'],
    };

    // Asynchronously dispatch notifications via Observer Pattern
    // This avoids blocking the HTTP response
    setImmediate(async () => {
      try {
        await this.dispatchNotifications(announcement);
      } catch (err) {
        const error = err as Error;
        logger.error(`AnnouncementService: Notification dispatch failed - ${error.message}`);
      }
    });

    return published;
  }

  /**
   * Dispatches notifications using the Observer Pattern.
   * Loads all registered observers and attaches them to the AnnouncementPublisher.
   * The publisher then calls update() on each observer.
   */
  private async dispatchNotifications(announcement: IAnnouncement): Promise<void> {
    // Create a new AnnouncementPublisher (Subject)
    const publisher = new AnnouncementPublisher();

    // Fetch all observers (STUDENT and TEACHER users)
    const observers = await this.userRepository.findObservers();

    // Register each user as the appropriate observer type
    for (const observerUser of observers) {
      const user: IUser = {
        id: observerUser.id,
        name: observerUser.name,
        email: observerUser.email,
        passwordHash: observerUser.passwordHash,
        role: observerUser.role as 'STUDENT' | 'TEACHER',
        phone: observerUser.phone,
        deviceToken: observerUser.deviceToken,
        createdAt: observerUser.createdAt,
      };

      if (observerUser.role === 'STUDENT') {
        publisher.attach(new StudentObserver(user));
      } else if (observerUser.role === 'TEACHER') {
        publisher.attach(new TeacherObserver(user));
      }
    }

    logger.info(`AnnouncementService: Dispatching notifications to ${publisher.getObserverCount()} observers`);

    // Trigger the Observer pattern - publish announcement
    await publisher.publish(announcement);

    logger.info(`AnnouncementService: Notification dispatch completed for announcement ID: ${announcement.id}`);
  }

  async getAll(status?: string, page = 1, limit = 10) {
    return this.announcementRepository.findAll(
      status as 'DRAFT' | 'PUBLISHED' | undefined,
      page,
      limit
    );
  }

  async getById(id: number) {
    const announcement = await this.announcementRepository.findById(id);
    if (!announcement) {
      throw new Error('Announcement not found');
    }
    return announcement;
  }

  async update(id: number, input: z.infer<typeof UpdateAnnouncementSchema>, userId: number, userRole: string) {
    const validated = UpdateAnnouncementSchema.parse(input);

    const existing = await this.announcementRepository.findById(id);
    if (!existing) {
      throw new Error('Announcement not found');
    }

    if (existing.createdById !== userId && userRole !== 'ADMIN') {
      throw new Error('You do not have permission to update this announcement');
    }

    const updated = await this.announcementRepository.update(id, {
      title: validated.title,
      description: validated.description,
      extraData: validated.extraData as Record<string, unknown> | undefined,
      status: validated.status,
      channels: validated.channels,
    });

    logger.info(`AnnouncementService: Announcement updated - ID: ${id}`);
    return updated;
  }

  async delete(id: number, userId: number, userRole: string) {
    const existing = await this.announcementRepository.findById(id);
    if (!existing) {
      throw new Error('Announcement not found');
    }

    if (existing.createdById !== userId && userRole !== 'ADMIN') {
      throw new Error('You do not have permission to delete this announcement');
    }

    await this.announcementRepository.delete(id);
    logger.info(`AnnouncementService: Announcement deleted - ID: ${id}`);
  }
}
