import { userService } from '../services/user.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const userController = {
  getProfile: asyncHandler(async (req, res) => {
    const user = await userService.getProfile(req.userId);
    res.status(200).json({ user });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const { name, phone, avatarUrl } = req.body;
    const user = await userService.updateProfile(req.userId, { name, phone, avatarUrl });
    res.status(200).json({ user });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    await userService.changePassword(req.userId, { currentPassword, newPassword });
    res.status(200).json({ message: 'Password updated successfully' });
  }),
};
