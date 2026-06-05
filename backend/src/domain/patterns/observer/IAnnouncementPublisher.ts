import { IAnnouncement } from '../../interfaces/IAnnouncement';
import { IObserver } from './IObserver';

/**
 * IAnnouncementPublisher - Subject Interface (Domain Layer - Observer Pattern)
 *
 * Defines the contract for the concrete subject (AnnouncementPublisher).
 * Manages the registration and removal of observers,
 * and triggers notifications when an announcement is published.
 *
 * Pattern: Observer
 * Role: Subject (Interface)
 */
export interface IAnnouncementPublisher {
  /**
   * Registers a new observer to receive future notifications.
   * @param observer - The observer to attach
   */
  attach(observer: IObserver): void;

  /**
   * Removes a previously registered observer.
   * @param observer - The observer to detach
   */
  detach(observer: IObserver): void;

  /**
   * Notifies all registered observers of a new published announcement.
   * @param announcement - The announcement that was published
   */
  notifyObservers(announcement: IAnnouncement): Promise<void>;
}
