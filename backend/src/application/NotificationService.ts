import { NotificationRepository } from '../infrastructure/repositories/NotificationRepository';
import logger from '../infrastructure/logger/Logger';

/**
 * NotificationService - Application Layer
 * Orchestrates notification history retrieval and system log queries.
 */
export class NotificationService {
  private notificationRepository: NotificationRepository;

  constructor() {
    this.notificationRepository = new NotificationRepository();
  }

  async getUserNotifications(userId: number) {
    logger.info(`NotificationService: Fetching notifications for user ID: ${userId}`);
    return this.notificationRepository.findByUserId(userId);
  }

  async markAsRead(id: number, userId: number) {
    logger.info(`NotificationService: Marking notification ${id} as read for user ${userId}`);
    return this.notificationRepository.markAsRead(id, userId);
  }

  async markAllAsRead(userId: number) {
    logger.info(`NotificationService: Marking all notifications as read for user ${userId}`);
    return this.notificationRepository.markAllAsRead(userId);
  }

  async getAllNotifications(page = 1, limit = 20) {
    logger.info('NotificationService: Fetching all system notifications');
    return this.notificationRepository.findAll(page, limit);
  }

  async getSystemLogs(page = 1, limit = 50, level?: string) {
    logger.info('NotificationService: Fetching system logs');
    return this.notificationRepository.findSystemLogs(page, limit, level);
  }
}
