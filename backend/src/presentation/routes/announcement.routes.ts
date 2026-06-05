import { Router, Response, NextFunction } from 'express';
import { AnnouncementService, CreateAnnouncementSchema, UpdateAnnouncementSchema } from '../../application/AnnouncementService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/authMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';

const router = Router();
const announcementService = new AnnouncementService();

/**
 * GET /api/announcements
 * Protected - List announcements (paginated)
 * Admin/Teacher can see DRAFT + PUBLISHED, students only PUBLISHED
 */
router.get(
  '/',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const statusQuery = req.query.status as string | undefined;

      // Non-admin/teacher users can only see published announcements
      let status = statusQuery;
      if (req.user!.role === 'STUDENT') {
        status = 'PUBLISHED';
      }

      const result = await announcementService.getAll(status, page, limit);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/announcements/:id
 * Protected - Get announcement detail
 */
router.get(
  '/:id',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const announcement = await announcementService.getById(id);
      res.status(200).json({
        success: true,
        data: { announcement },
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/announcements
 * Admin, Teacher - Create a new announcement (uses AnnouncementFactory)
 */
router.post(
  '/',
  authMiddleware,
  roleMiddleware(['ADMIN', 'TEACHER']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const announcement = await announcementService.create(req.body, req.user!.userId);
      res.status(201).json({
        success: true,
        data: { announcement },
        message: 'Announcement created successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/announcements/:id
 * Admin, Teacher - Update an announcement
 */
router.patch(
  '/:id',
  authMiddleware,
  roleMiddleware(['ADMIN', 'TEACHER']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const announcement = await announcementService.update(id, req.body, req.user!.userId, req.user!.role);
      res.status(200).json({
        success: true,
        data: { announcement },
        message: 'Announcement updated successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/announcements/:id/publish
 * Admin, Teacher - Publish an announcement (triggers Observer pattern)
 */
router.post(
  '/:id/publish',
  authMiddleware,
  roleMiddleware(['ADMIN', 'TEACHER']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const announcement = await announcementService.publish(id, req.user!.userId, req.body.channels);
      res.status(200).json({
        success: true,
        data: { announcement },
        message: 'Announcement published successfully. Notifications are being dispatched.',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * DELETE /api/announcements/:id
 * Admin, Teacher - Delete an announcement
 */
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['ADMIN', 'TEACHER']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      await announcementService.delete(id, req.user!.userId, req.user!.role);
      res.status(200).json({
        success: true,
        message: 'Announcement deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
