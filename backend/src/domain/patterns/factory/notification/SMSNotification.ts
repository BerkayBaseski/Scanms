import { INotificationSender } from '../../../interfaces/INotification';
import { IUser } from '../../../interfaces/IUser';

/**
 * SMSNotification - Concrete Notification Type (Domain Layer - Factory Pattern)
 *
 * Simulates sending an SMS notification to a user.
 * Per SRS FR-09: logs 'Sending SMS to <user.phone>: <message>' to console.
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class SMSNotification implements INotificationSender {
  private user: IUser;
  private message: string;

  constructor(user: IUser, message: string) {
    this.user = user;
    this.message = message;
  }

  /**
   * Simulates SMS delivery via console output.
   * In production, this would invoke an SMS gateway API (Twilio, etc.).
   */
  public send(): void {
    const phone = this.user.phone || 'N/A';
    console.log(`📱 Sending SMS to ${phone}: ${this.message}`);
  }
}
