import { AnnouncementType } from './announcement.types';
import { UserRole, NotificationChannel } from './user.types';

export type NotificationStatus = 'SENT' | 'FAILED';

export interface Notification {
  id: number;
  userId: number;
  announcementId: number;
  channel: NotificationChannel;
  message: string;
  status: NotificationStatus;
  isRead: boolean;
  sentAt: string;
  announcement?: {
    id: number;
    title: string;
    type: AnnouncementType;
    publishedAt?: string | null;
  };
  user?: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
  };
}

export type LogLevel = 'INFO' | 'WARN' | 'ERROR';

export interface SystemLog {
  id: number;
  level: LogLevel;
  message: string;
  createdAt: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  total: number;
  page: number;
  totalPages: number;
}

export interface SystemLogsResponse {
  logs: SystemLog[];
  total: number;
  page: number;
  totalPages: number;
  counts?: {
    INFO: number;
    WARN: number;
    ERROR: number;
  };
}
