import { IAnnouncement, AnnouncementType } from '../../../interfaces/IAnnouncement';
import { UserRole } from '../../../interfaces/IUser';
import { BaseAnnouncement } from './BaseAnnouncement';

/**
 * EventAnnouncement - Concrete Announcement Type (Domain Layer - Factory Pattern)
 *
 * Represents a campus event announcement with event-specific fields:
 * - eventDate: Date and time of the event
 * - location: Physical or virtual location of the event
 *
 * Affected roles: STUDENT, TEACHER
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class EventAnnouncement extends BaseAnnouncement {
  constructor(data: IAnnouncement) {
    super(data);
  }

  public getType(): AnnouncementType {
    return 'EVENT';
  }

  public getAffectedRoles(): UserRole[] {
    return ['STUDENT', 'TEACHER'];
  }

  public validate(): boolean {
    const extra = this.data.extraData as { eventDate?: string; location?: string } | null;
    return !!(this.data.title && this.data.description && extra?.eventDate && extra?.location);
  }
}
