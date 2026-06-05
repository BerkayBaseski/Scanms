import { IAnnouncement, AnnouncementType } from '../../../interfaces/IAnnouncement';
import { UserRole } from '../../../interfaces/IUser';
import { BaseAnnouncement } from './BaseAnnouncement';

/**
 * ExamAnnouncement - Concrete Announcement Type (Domain Layer - Factory Pattern)
 *
 * Represents an exam announcement with exam-specific fields:
 * - examDate: Date of the examination
 * - courseCode: The course identifier (e.g., CS301)
 *
 * Affected roles: STUDENT, TEACHER
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class ExamAnnouncement extends BaseAnnouncement {
  constructor(data: IAnnouncement) {
    super(data);
  }

  public getType(): AnnouncementType {
    return 'EXAM';
  }

  public getAffectedRoles(): UserRole[] {
    return ['STUDENT', 'TEACHER'];
  }

  public validate(): boolean {
    const extra = this.data.extraData as { examDate?: string; courseCode?: string } | null;
    return !!(this.data.title && this.data.description && extra?.examDate && extra?.courseCode);
  }
}
