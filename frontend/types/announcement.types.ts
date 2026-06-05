import { UserRole } from './user.types';

export type AnnouncementType = 'EXAM' | 'EVENT' | 'FOOD_MENU' | 'LIBRARY';
export type AnnouncementStatus = 'DRAFT' | 'PUBLISHED';

export interface Announcement {
  id: number;
  title: string;
  description: string;
  type: AnnouncementType;
  status: AnnouncementStatus;
  extraData?: Record<string, unknown> | null;
  affectedRoles: UserRole[];
  createdById: number;
  createdBy: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
  };
  publishedAt?: string | null;
  createdAt: string;
  channels?: string[] | null;
}

export interface AnnouncementsResponse {
  announcements: Announcement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateAnnouncementInput {
  title: string;
  description: string;
  type: AnnouncementType;
  extraData?: Record<string, unknown>;
}
