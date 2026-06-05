import { IAnnouncement, AnnouncementType } from '../../../interfaces/IAnnouncement';
import { UserRole } from '../../../interfaces/IUser';
import { BaseAnnouncement } from './BaseAnnouncement';

/**
 * LibraryAnnouncement - Concrete Announcement Type (Domain Layer - Factory Pattern)
 *
 * Represents a library announcement with library-specific fields:
 * - effectiveDate: The date the library change or update takes effect
 *
 * Affected roles: STUDENT, TEACHER
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class LibraryAnnouncement extends BaseAnnouncement {
  constructor(data: IAnnouncement) {
    super(data);
  }

  public getType(): AnnouncementType {
    return 'LIBRARY';
  }

  public getAffectedRoles(): UserRole[] {
    return ['STUDENT', 'TEACHER'];
  }

  public validate(): boolean {
    const extra = this.data.extraData as { effectiveDate?: string } | null;
    return !!(this.data.title && this.data.description && extra?.effectiveDate);
  }
}
