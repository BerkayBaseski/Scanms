import { IObserver } from '../../domain/patterns/observer/IObserver';
import { IAnnouncement } from '../../domain/interfaces/IAnnouncement';
import { IUser } from '../../domain/interfaces/IUser';
import { NotificationFactory } from '../../domain/patterns/factory/notification/NotificationFactory';
import prisma from '../../infrastructure/database/prisma';
import logger from '../../infrastructure/logger/Logger';

/**
 * StudentObserver - Concrete Observer A (Application Layer - Observer Pattern)
 *
 * Handles the notification delivery for a specific Student user.
 * When update() is called by the AnnouncementPublisher:
 *   1. Checks if the announcement's affectedRoles includes 'STUDENT'
 *   2. Retrieves the student's notification channel preferences
 *   3. Uses NotificationFactory to create and send a notification per channel
 *   4. Persists each notification to the database
 *
 * Pattern: Observer
 * Role: Concrete Observer A
 */
export class StudentObserver implements IObserver {
  private user: IUser;

  constructor(user: IUser) {
    this.user = user;
  }

  /**
   * Called by AnnouncementPublisher when an announcement is published.
   * Dispatches notifications to this student via their preferred channels.
   *
   * @param announcement - The published announcement
   */
  public async update(announcement: IAnnouncement): Promise<void> {
    // Check if this student should receive this announcement
    if (!announcement.affectedRoles.includes('STUDENT')) {
      return;
    }

    logger.info(`StudentObserver: Processing notification for student "${this.user.email}" - announcement "${announcement.title}"`);

    // Retrieve the student's notification channel preferences
    const preferences = await prisma.notificationPreference.findMany({
      where: { userId: this.user.id },
    });

    if (preferences.length === 0) {
      logger.warn(`StudentObserver: No notification preferences found for student "${this.user.email}"`);
      return;
    }

    // Intersect the student's preferences with the announcement's chosen channels
    const selectedChannels = (announcement.channels as string[]) || ['EMAIL', 'SMS', 'PUSH'];
    const targetChannels = preferences
      .map((p: any) => p.channel as 'EMAIL' | 'SMS' | 'PUSH')
      .filter((ch: string) => selectedChannels.includes(ch));

    if (targetChannels.length === 0) {
      logger.info(`StudentObserver: No overlapping channels found for student "${this.user.email}" - Announcement: "${announcement.title}"`);
      return;
    }

    // For each preferred and selected channel, use NotificationFactory to send the notification
    for (const channel of targetChannels) {
      const message = `[SCANMS] ${announcement.type}: ${announcement.title} - ${announcement.description.substring(0, 100)}...`;

      try {
        // Factory Pattern: Use NotificationFactory to create the appropriate notification object
        const notification = NotificationFactory.create(channel, this.user, message);
        notification.send(); // Simulates sending via console output

        // Persist notification to database
        await prisma.notification.create({
          data: {
            userId: this.user.id,
            announcementId: announcement.id,
            channel,
            message,
            status: 'SENT',
            isRead: false,
          } as any,
        });

        logger.info(`StudentObserver: Notification SENT via ${channel} to student "${this.user.email}" for announcement "${announcement.title}"`);
      } catch (error) {
        const err = error as Error;
        // Persist failed notification
        await prisma.notification.create({
          data: {
            userId: this.user.id,
            announcementId: announcement.id,
            channel,
            message,
            status: 'FAILED',
            isRead: false,
          } as any,
        });
        logger.error(`StudentObserver: Notification FAILED via ${channel} for student "${this.user.email}" - ${err.message}`);
      }
    }
  }
}
