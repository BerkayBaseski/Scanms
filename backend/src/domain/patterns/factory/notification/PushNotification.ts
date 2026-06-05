import { INotificationSender } from '../../../interfaces/INotification';
import { IUser } from '../../../interfaces/IUser';

/**
 * PushNotification - Concrete Notification Type (Domain Layer - Factory Pattern)
 *
 * Simulates sending a push notification to a user's device.
 * Per SRS FR-09: logs 'Sending PUSH to <user.deviceToken>: <message>' to console.
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class PushNotification implements INotificationSender {
  private user: IUser;
  private message: string;

  constructor(user: IUser, message: string) {
    this.user = user;
    this.message = message;
  }

  /**
   * Simulates push notification delivery via console output.
   * In production, this would invoke Firebase Cloud Messaging or similar.
   */
  public send(): void {
    const deviceToken = this.user.deviceToken || 'N/A';
    console.log(`🔔 Sending PUSH to ${deviceToken}: ${this.message}`);
  }
}
