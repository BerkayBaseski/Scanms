export type NotificationChannel = 'EMAIL' | 'SMS' | 'PUSH';
export type NotificationStatus = 'SENT' | 'FAILED';

/**
 * INotification - Domain Interface (Domain Layer)
 * Defines the contract for a Notification entity in the domain model.
 */
export interface INotification {
  id: number;
  userId: number;
  announcementId: number;
  channel: NotificationChannel;
  message: string;
  status: NotificationStatus;
  sentAt: Date;
}

/**
 * INotificationSender - Interface for all notification types (Domain Layer)
 * Used by the Factory Pattern to define a common send() contract.
 */
export interface INotificationSender {
  send(): void;
}
