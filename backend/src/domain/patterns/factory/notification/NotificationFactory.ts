import { INotificationSender, NotificationChannel } from '../../../interfaces/INotification';
import { IUser } from '../../../interfaces/IUser';
import { EmailNotification } from './EmailNotification';
import { SMSNotification } from './SMSNotification';
import { PushNotification } from './PushNotification';

/**
 * NotificationFactory - Factory Class (Domain Layer - Factory Pattern)
 *
 * Centralizes the creation of notification sender objects.
 * Client code never directly instantiates concrete notification classes —
 * they call NotificationFactory.create(channel, user, message) instead.
 *
 * This makes it easy to add new notification channels (e.g., 'WHATSAPP')
 * without modifying existing code (Open/Closed Principle).
 *
 * Pattern: Factory
 * Role: Factory (Creator)
 *
 * Supported channels:
 *   'EMAIL' → EmailNotification
 *   'SMS'   → SMSNotification
 *   'PUSH'  → PushNotification
 */
export class NotificationFactory {
  /**
   * Creates and returns the appropriate notification sender object.
   *
   * @param channel - The notification channel string
   * @param user - The recipient user
   * @param message - The notification message to send
   * @returns The appropriate concrete notification sender instance
   * @throws Error if the channel is not recognized
   */
  public static create(channel: NotificationChannel, user: IUser, message: string): INotificationSender {
    switch (channel) {
      case 'EMAIL':
        return new EmailNotification(user, message);
      case 'SMS':
        return new SMSNotification(user, message);
      case 'PUSH':
        return new PushNotification(user, message);
      default:
        throw new Error(`NotificationFactory: Unknown notification channel "${channel}"`);
    }
  }
}
