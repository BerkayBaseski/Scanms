import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware';

type Role = 'ADMIN' | 'STUDENT' | 'TEACHER';

/**
 * roleMiddleware - Presentation Layer (Middleware)
 * Factory function that creates a middleware to check user roles.
 * Returns 403 Forbidden if the user's role is not in the allowed list.
 *
 * Usage:
 *   router.get('/admin-only', authMiddleware, roleMiddleware(['ADMIN']), handler)
 *   router.post('/create', authMiddleware, roleMiddleware(['ADMIN', 'TEACHER']), handler)
 */
export const roleMiddleware = (allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403).json({
        success: false,
        error: `Access denied. Required roles: ${allowedRoles.join(', ')}. Your role: ${req.user.role}`,
      });
      return;
    }

    next();
  };
};
