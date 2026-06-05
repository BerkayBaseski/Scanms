import { Router, Response, NextFunction } from 'express';
import { UserService, UpdatePreferencesSchema, AdminUpdateUserSchema, UserUpdateSelfSchema } from '../../application/UserService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/authMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';

const router = Router();
const userService = new UserService();

/**
 * GET /api/users
 * Admin only - List all users
 */
router.get(
  '/',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const users = await userService.getAllUsers();
      res.status(200).json({
        success: true,
        data: { users, total: users.length },
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/users/:id
 * Admin or self - Get user details
 */
router.get(
  '/:id',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const targetId = parseInt(req.params.id);

      // Allow admin or the user themselves
      if (req.user!.role !== 'ADMIN' && req.user!.userId !== targetId) {
        res.status(403).json({
          success: false,
          error: 'Access denied. You can only view your own profile.',
        });
        return;
      }

      const user = await userService.getById(targetId);
      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/users/:id/preferences
 * Self only - Update notification channel preferences
 */
router.patch(
  '/:id/preferences',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const targetId = parseInt(req.params.id);

      // Only allow updating own preferences
      if (req.user!.userId !== targetId) {
        res.status(403).json({
          success: false,
          error: 'Access denied. You can only update your own preferences.',
        });
        return;
      }

      const validated = UpdatePreferencesSchema.parse(req.body);
      const user = await userService.updatePreferences(targetId, validated.channels);

      res.status(200).json({
        success: true,
        data: { user },
        message: 'Notification preferences updated successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/users/:id
 * Admin or self - Update user properties
 */
router.patch(
  '/:id',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const targetId = parseInt(req.params.id);

      // Only allow ADMIN or the user themselves to update details
      if (req.user!.role !== 'ADMIN' && req.user!.userId !== targetId) {
        res.status(403).json({
          success: false,
          error: 'Access denied. You can only update your own profile.',
        });
        return;
      }

      let user;
      if (req.user!.role === 'ADMIN') {
        const validated = AdminUpdateUserSchema.parse(req.body);
        user = await userService.updateUser(targetId, validated);
      } else {
        const validated = UserUpdateSelfSchema.parse(req.body);
        user = await userService.updateSelf(targetId, validated);
      }

      res.status(200).json({
        success: true,
        data: { user },
        message: 'User updated successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * DELETE /api/users/:id
 * Admin only - Delete a user
 */
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const targetId = parseInt(req.params.id);

      // Prevent admin from deleting themselves
      if (req.user!.userId === targetId) {
        res.status(400).json({
          success: false,
          error: 'You cannot delete your own account',
        });
        return;
      }

      await userService.deleteUser(targetId);
      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
