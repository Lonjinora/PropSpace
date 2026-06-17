import { userRepository } from '../repositories/user.repository.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Controller/Service layer: profile read/write and security adjustments.
 */
export const userService = {
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    return user.toJSON();
  },

  // Only whitelisted profile fields may be written from the client.
  async updateProfile(userId, { name, phone, avatarUrl }) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

    await user.save();
    return user.toJSON();
  },

  // Verify the current password before allowing a change.
  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await userRepository.findByIdWithPassword(userId);
    if (!user) throw ApiError.notFound('User not found');

    const ok = await user.comparePassword(currentPassword);
    if (!ok) throw ApiError.unauthorized('Current password is incorrect');

    user.passwordHash = await User.hashPassword(newPassword);
    await user.save();
    return { success: true };
  },
};
