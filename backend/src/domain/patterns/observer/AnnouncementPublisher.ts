import { IAnnouncement } from '../../interfaces/IAnnouncement';
import { IAnnouncementPublisher } from './IAnnouncementPublisher';
import { IObserver } from './IObserver';

/**
 * AnnouncementPublisher - Concrete Subject (Domain Layer - Observer Pattern)
 *
 * Implements the IAnnouncementPublisher (Subject) interface.
 * Maintains a list of registered observers (StudentObserver, TeacherObserver).
 * When an announcement is published via publish(), it calls notifyObservers()
 * which in turn calls update() on every registered observer.
 *
 * The publisher does NOT know the concrete types of its observers —
 * it only depends on the IObserver interface. This decouples the publisher
 * from the concrete notification delivery logic.
 *
 * Pattern: Observer
 * Role: Concrete Subject
 */
export class AnnouncementPublisher implements IAnnouncementPublisher {
  private observers: IObserver[] = [];

  /**
   * Registers an observer so it will be notified on future announcements.
   * @param observer - The observer to attach
   */
  public attach(observer: IObserver): void {
    const exists = this.observers.includes(observer);
    if (!exists) {
      this.observers.push(observer);
      console.log(`[AnnouncementPublisher] Observer attached. Total observers: ${this.observers.length}`);
    }
  }

  /**
   * Removes a previously registered observer.
   * @param observer - The observer to detach
   */
  public detach(observer: IObserver): void {
    const index = this.observers.indexOf(observer);
    if (index !== -1) {
      this.observers.splice(index, 1);
      console.log(`[AnnouncementPublisher] Observer detached. Total observers: ${this.observers.length}`);
    }
  }

  /**
   * Iterates all registered observers and calls their update() method.
   * This is the core of the Observer pattern — the publisher notifies all
   * subscribers without knowing what concrete actions they take.
   *
   * @param announcement - The published announcement to broadcast
   */
  public async notifyObservers(announcement: IAnnouncement): Promise<void> {
    console.log(
      `[AnnouncementPublisher] Notifying ${this.observers.length} observers for announcement ID: ${announcement.id} - "${announcement.title}"`
    );

    const notificationPromises = this.observers.map((observer) =>
      observer.update(announcement).catch((err) => {
        console.error(`[AnnouncementPublisher] Observer update failed - ${err.message}`);
      })
    );

    await Promise.all(notificationPromises);
    console.log(`[AnnouncementPublisher] All observers notified for announcement ID: ${announcement.id}`);
  }

  /**
   * Publishes an announcement by notifying all registered observers.
   * This is the entry point called by AnnouncementService.
   *
   * @param announcement - The announcement to publish and broadcast
   */
  public async publish(announcement: IAnnouncement): Promise<void> {
    console.log(`[AnnouncementPublisher] Publishing announcement ID: ${announcement.id} - "${announcement.title}"`);
    await this.notifyObservers(announcement);
  }

  /**
   * Returns the current count of registered observers (for testing/monitoring).
   */
  public getObserverCount(): number {
    return this.observers.length;
  }
}
