import { IObserver } from '../../domain/patterns/observer/IObserver';
import { IAnnouncement } from '../../domain/interfaces/IAnnouncement';
import { IUser } from '../../domain/interfaces/IUser';
import { NotificationFactory } from '../../domain/patterns/factory/notification/NotificationFactory';
import prisma from '../../infrastructure/database/prisma';
import logger from '../../infrastructure/logger/Logger';

/**
 * TeacherObserver - Concrete Observer B (Application Layer - Observer Pattern)
 *
 * Handles the notification delivery for a specific Teacher user.
 * Teachers act as both publishers (create/publish announcements) and observers
 * (receive notifications for relevant announcements).
 *
 * When update() is called by the AnnouncementPublisher:
 *   1. Checks if the announcement's affectedRoles includes 'TEACHER'
 *   2. Retrieves the teacher's notification channel preferences
 *   3. Uses NotificationFactory to create and send a notification per channel
 *   4. Persists each notification to the database
 *
 * Pattern: Observer
 * Role: Concrete Observer B
 */
export class TeacherObserver implements IObserver {
  private user: IUser;

  constructor(user: IUser) {
    this.user = user;
  }

  /**
   * Called by AnnouncementPublisher when an announcement is published.
   * Dispatches notifications to this teacher via their preferred channels.
   *
   * @param announcement - The published announcement
   */
  public async update(announcement: IAnnouncement): Promise<void> {
    // Check if this teacher should receive this announcement
    if (!announcement.affectedRoles.includes('TEACHER')) {
      return;
    }

    logger.info(`TeacherObserver: Processing notification for teacher "${this.user.email}" - announcement "${announcement.title}"`);

    // Retrieve the teacher's notification channel preferences
    const preferences = await prisma.notificationPreference.findMany({
      where: { userId: this.user.id },
    });

    if (preferences.length === 0) {
      logger.warn(`TeacherObserver: No notification preferences found for teacher "${this.user.email}"`);
      return;
    }

    // Intersect the teacher's preferences with the announcement's chosen channels
    const selectedChannels = (announcement.channels as string[]) || ['EMAIL', 'SMS', 'PUSH'];
    const targetChannels = preferences
      .map((p: any) => p.channel as 'EMAIL' | 'SMS' | 'PUSH')
      .filter((ch: string) => selectedChannels.includes(ch));

    if (targetChannels.length === 0) {
      logger.info(`TeacherObserver: No overlapping channels found for teacher "${this.user.email}" - Announcement: "${announcement.title}"`);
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

        logger.info(`TeacherObserver: Notification SENT via ${channel} to teacher "${this.user.email}" for announcement "${announcement.title}"`);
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
        logger.error(`TeacherObserver: Notification FAILED via ${channel} for teacher "${this.user.email}" - ${err.message}`);
      }
    }
  }
}
