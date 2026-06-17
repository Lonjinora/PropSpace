import { User } from '../models/User.js';

/**
 * Data repository layer: the only place that talks to the User model directly.
 */
export const userRepository = {
  create(data) {
    return User.create(data);
  },

  findById(id) {
    return User.findById(id);
  },

  findByEmail(email, { withPassword = false } = {}) {
    const query = User.findOne({ email: email.toLowerCase() });
    if (withPassword) query.select('+passwordHash');
    return query;
  },

  findByUsername(username) {
    return User.findOne({ username });
  },

  // Returns the document including the password hash for verification flows.
  findByIdWithPassword(id) {
    return User.findById(id).select('+passwordHash');
  },

  findByEmailOrUsername(email, username) {
    return User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
  },
};
