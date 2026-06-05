import { Router, Response, NextFunction } from 'express';
import { UserService, RegisterSchema, LoginSchema } from '../../application/UserService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = Router();
const userService = new UserService();

/**
 * POST /api/auth/register
 * Public - Register a new user (Student or Teacher)
 */
router.post('/register', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await userService.register(req.body);
    res.status(201).json({
      success: true,
      data: result,
      message: 'Registration successful',
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Public - Authenticate user and return JWT token
 */
router.post('/login', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await userService.login(req.body);
    res.status(200).json({
      success: true,
      data: result,
      message: 'Login successful',
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Protected - Get current authenticated user's profile
 */
router.get('/me', authMiddleware, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getById(req.user!.userId);
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
