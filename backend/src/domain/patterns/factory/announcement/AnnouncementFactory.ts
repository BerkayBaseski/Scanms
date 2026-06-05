import { IAnnouncement, AnnouncementType, IAnnouncementDomain } from '../../../interfaces/IAnnouncement';
import { ExamAnnouncement } from './ExamAnnouncement';
import { EventAnnouncement } from './EventAnnouncement';
import { FoodMenuAnnouncement } from './FoodMenuAnnouncement';
import { LibraryAnnouncement } from './LibraryAnnouncement';

/**
 * AnnouncementFactory - Factory Class (Domain Layer - Factory Pattern)
 *
 * Centralizes the creation of announcement objects.
 * Client code never directly instantiates concrete announcement classes —
 * they call AnnouncementFactory.create(type, data) instead.
 *
 * This makes it trivial to add new announcement types without modifying
 * existing client code (Open/Closed Principle).
 *
 * Pattern: Factory
 * Role: Factory (Creator)
 *
 * Supported types:
 *   'EXAM'      → ExamAnnouncement
 *   'EVENT'     → EventAnnouncement
 *   'FOOD_MENU' → FoodMenuAnnouncement
 *   'LIBRARY'   → LibraryAnnouncement
 */
export class AnnouncementFactory {
  /**
   * Creates and returns the appropriate announcement domain object.
   *
   * @param type - The announcement type string
   * @param data - The announcement data to populate the object with
   * @returns The appropriate concrete announcement instance
   * @throws Error if the type is not recognized
   */
  public static create(type: AnnouncementType, data: IAnnouncement): IAnnouncementDomain {
    switch (type) {
      case 'EXAM':
        return new ExamAnnouncement(data);
      case 'EVENT':
        return new EventAnnouncement(data);
      case 'FOOD_MENU':
        return new FoodMenuAnnouncement(data);
      case 'LIBRARY':
        return new LibraryAnnouncement(data);
      default:
        throw new Error(`AnnouncementFactory: Unknown announcement type "${type}"`);
    }
  }
}
