import { IAnnouncement } from '../../interfaces/IAnnouncement';

/**
 * IObserver - Observer Interface (Domain Layer - Observer Pattern)
 *
 * Defines the contract for all concrete observers.
 * Each observer must implement the update() method which is called
 * by the subject (AnnouncementPublisher) when a new announcement is published.
 *
 * Pattern: Observer
 * Role: Observer (Interface)
 */
export interface IObserver {
  /**
   * Called by the subject when an announcement is published.
   * The observer is responsible for dispatching notifications to the user.
   *
   * @param announcement - The published announcement data
   */
  update(announcement: IAnnouncement): Promise<void>;
}
