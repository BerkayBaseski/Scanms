import { UserRole } from './IUser';

export type AnnouncementType = 'EXAM' | 'EVENT' | 'FOOD_MENU' | 'LIBRARY';
export type AnnouncementStatus = 'DRAFT' | 'PUBLISHED';

/**
 * IAnnouncement - Domain Interface (Domain Layer)
 * Defines the contract for an Announcement entity in the domain model.
 */
export interface IAnnouncement {
  id: number;
  title: string;
  description: string;
  type: AnnouncementType;
  status: AnnouncementStatus;
  extraData?: Record<string, unknown> | null;
  affectedRoles: UserRole[];
  createdById: number;
  publishedAt?: Date | null;
  createdAt: Date;
  channels?: string[] | null;
}

export interface IAnnouncementDomain {
  getType(): AnnouncementType;
  getAffectedRoles(): UserRole[];
  validate(): boolean;
  toJSON(): IAnnouncement;
}
