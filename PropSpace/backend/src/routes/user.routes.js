import { Router } from 'express';
import { body } from 'express-validator';
import { userController } from '../controllers/user.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// All profile routes are protected.
router.use(requireAuth);

const profileRules = [
  body('name').optional().trim().isLength({ max: 80 }),
  body('phone').optional().trim().isLength({ max: 30 }),
  body('avatarUrl').optional({ values: 'falsy' }).isURL().withMessage('Avatar must be a valid URL'),
];

const passwordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

router.get('/me', userController.getProfile);
router.put('/me', validate(profileRules), userController.updateProfile);
router.put('/me/password', validate(passwordRules), userController.changePassword);

export default router;
