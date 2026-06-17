import { Property } from '../models/Property.js';

/**
 * Data repository layer: encapsulates all Property persistence queries.
 */
export const propertyRepository = {
  create(data) {
    return Property.create(data);
  },

  findById(id) {
    return Property.findById(id).populate('owner', 'username name avatarUrl email phone');
  },

  // Raw fetch without population, used for ownership checks before mutations.
  findRawById(id) {
    return Property.findById(id);
  },

  /**
   * Public feed with optional filters and pagination.
   * @param {object} filter - mongo filter object
   * @param {object} options - { skip, limit, sort }
   */
  async findMany(filter, { skip = 0, limit = 12, sort = { createdAt: -1 } } = {}) {
    const [items, total] = await Promise.all([
      Property.find(filter)
        .populate('owner', 'username name avatarUrl')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Property.countDocuments(filter),
    ]);
    return { items, total };
  },

  findByOwner(ownerId, { skip = 0, limit = 50, sort = { createdAt: -1 } } = {}) {
    return Property.find({ owner: ownerId }).sort(sort).skip(skip).limit(limit);
  },

  updateById(id, update) {
    return Property.findByIdAndUpdate(id, update, { new: true, runValidators: true }).populate(
      'owner',
      'username name avatarUrl email phone'
    );
  },

  deleteById(id) {
    return Property.findByIdAndDelete(id);
  },
};
