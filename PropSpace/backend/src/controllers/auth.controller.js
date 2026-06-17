import { authService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { username, email, password, name } = req.body;
    const result = await authService.register({ username, email, password, name });
    res.status(201).json(result);
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.status(200).json(result);
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.me(req.userId);
    res.status(200).json({ user });
  }),
};
