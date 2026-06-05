import { INotificationSender } from '../../../interfaces/INotification';
import { IUser } from '../../../interfaces/IUser';

/**
 * EmailNotification - Concrete Notification Type (Domain Layer - Factory Pattern)
 *
 * Simulates sending an email notification to a user.
 * Per SRS FR-09: logs 'Sending EMAIL to <user.email>: <message>' to console.
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class EmailNotification implements INotificationSender {
  private user: IUser;
  private message: string;

  constructor(user: IUser, message: string) {
    this.user = user;
    this.message = message;
  }

  /**
   * Simulates email delivery via console output.
   * In production, this would invoke an SMTP service.
   */
  public send(): void {
    console.log(`📧 Sending EMAIL to ${this.user.email}: ${this.message}`);
  }
}
