import { Router, Response, NextFunction } from 'express';
import { NotificationService } from '../../application/NotificationService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/authMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';

const router = Router();
const notificationService = new NotificationService();

/**
 * GET /api/logs
 * Admin only - Retrieve system logs from the Logger singleton
 */
router.get(
  '/',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const level = req.query.level as string || undefined;
      const result = await notificationService.getSystemLogs(page, limit, level);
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
