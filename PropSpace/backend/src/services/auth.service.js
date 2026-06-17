import { userRepository } from '../repositories/user.repository.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';

/**
 * Controller/Service layer: implements authentication business rules.
 */
export const authService = {
  async register({ username, email, password, name }) {
    const existing = await userRepository.findByEmailOrUsername(email, username);
    if (existing) {
      const field = existing.email === email.toLowerCase() ? 'email' : 'username';
      throw ApiError.conflict(`An account with this ${field} already exists`);
    }

    const passwordHash = await User.hashPassword(password);
    const user = await userRepository.create({
      username,
      email,
      passwordHash,
      name: name || '',
    });

    const token = signToken({ sub: user.id });
    return { user: user.toJSON(), token };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email, { withPassword: true });
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const token = signToken({ sub: user.id });
    return { user: user.toJSON(), token };
  },

  async me(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return user.toJSON();
  },
};
