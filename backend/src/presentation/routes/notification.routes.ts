import { Router, Response, NextFunction } from 'express';
import { NotificationService } from '../../application/NotificationService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/authMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';

const router = Router();
const notificationService = new NotificationService();

/**
 * GET /api/notifications
 * Protected - Get current user's notification history
 */
router.get(
  '/',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const notifications = await notificationService.getUserNotifications(req.user!.userId);
      res.status(200).json({
        success: true,
        data: { notifications, total: notifications.length },
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/notifications/:id/read
 * Protected - Mark notification as read
 */
router.patch(
  '/:id/read',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      await notificationService.markAsRead(id, req.user!.userId);
      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/notifications/read-all
 * Protected - Mark all notifications as read
 */
router.post(
  '/read-all',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await notificationService.markAllAsRead(req.user!.userId);
      res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/notifications/all
 * Admin only - Get all system-wide notifications
 */
router.get(
  '/all',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await notificationService.getAllNotifications(page, limit);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
