import { IAnnouncement, AnnouncementType } from '../../../interfaces/IAnnouncement';
import { UserRole } from '../../../interfaces/IUser';
import { BaseAnnouncement } from './BaseAnnouncement';

/**
 * FoodMenuAnnouncement - Concrete Announcement Type (Domain Layer - Factory Pattern)
 *
 * Represents a food menu announcement with menu-specific fields:
 * - menuDate: The date the menu is applicable
 *
 * Affected roles: STUDENT only
 *
 * Pattern: Factory
 * Role: Concrete Product
 */
export class FoodMenuAnnouncement extends BaseAnnouncement {
  constructor(data: IAnnouncement) {
    super(data);
  }

  public getType(): AnnouncementType {
    return 'FOOD_MENU';
  }

  public getAffectedRoles(): UserRole[] {
    return ['STUDENT'];
  }

  public validate(): boolean {
    const extra = this.data.extraData as { menuDate?: string } | null;
    return !!(this.data.title && this.data.description && extra?.menuDate);
  }
}
