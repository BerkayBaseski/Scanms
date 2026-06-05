import { IAnnouncement, IAnnouncementDomain, AnnouncementType } from '../../../interfaces/IAnnouncement';
import { UserRole } from '../../../interfaces/IUser';

/**
 * BaseAnnouncement - Abstract base class for all announcement types (Domain Layer)
 * All concrete announcement classes extend this.
 */
export abstract class BaseAnnouncement implements IAnnouncementDomain {
  protected data: IAnnouncement;

  constructor(data: IAnnouncement) {
    this.data = data;
  }

  public abstract getType(): AnnouncementType;
  public abstract getAffectedRoles(): UserRole[];
  public abstract validate(): boolean;

  public toJSON(): IAnnouncement {
    return this.data;
  }
}
