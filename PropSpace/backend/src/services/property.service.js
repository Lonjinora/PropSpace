import { propertyRepository } from '../repositories/property.repository.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_LIMIT = 50;

/**
 * Controller/Service layer: property business rules, filtering and ownership.
 */
export const propertyService = {
  /**
   * Build a public feed with city/price/type filters and pagination.
   * Query params are validated/coerced here before reaching the data layer.
   */
  async list(query) {
    const filter = {};

    if (query.city) {
      filter.city = new RegExp(`^${escapeRegex(query.city)}`, 'i');
    }
    if (query.propertyType) {
      filter.propertyType = query.propertyType;
    }
    if (query.purpose) {
      filter.purpose = query.purpose;
    }

    const priceFilter = {};
    if (query.minPrice !== undefined && query.minPrice !== '') {
      priceFilter.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined && query.maxPrice !== '') {
      priceFilter.$lte = Number(query.maxPrice);
    }
    if (Object.keys(priceFilter).length) {
      filter.price = priceFilter;
    }

    if (query.q) {
      const rx = new RegExp(escapeRegex(query.q), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || 12));
    const skip = (page - 1) * limit;

    const { items, total } = await propertyRepository.findMany(filter, { skip, limit });
    return {
      items: items.map((doc) => doc.toJSON()),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  },

  async getById(id) {
    const property = await propertyRepository.findById(id);
    if (!property) throw ApiError.notFound('Property not found');
    return property.toJSON();
  },

  async listMine(ownerId) {
    const items = await propertyRepository.findByOwner(ownerId);
    return items.map((doc) => doc.toJSON());
  },

  async create(ownerId, data) {
    const property = await propertyRepository.create({ ...data, owner: ownerId });
    const populated = await propertyRepository.findById(property.id);
    return populated.toJSON();
  },

  /**
   * Update with strict ownership enforcement at the service level: a non-author
   * is rejected with 403 before any write reaches the database.
   */
  async update(id, userId, data) {
    const existing = await propertyRepository.findRawById(id);
    if (!existing) throw ApiError.notFound('Property not found');
    if (existing.owner.toString() !== userId) {
      throw ApiError.forbidden('You are not allowed to modify this listing');
    }
    const updated = await propertyRepository.updateById(id, data);
    return updated.toJSON();
  },

  async remove(id, userId) {
    const existing = await propertyRepository.findRawById(id);
    if (!existing) throw ApiError.notFound('Property not found');
    if (existing.owner.toString() !== userId) {
      throw ApiError.forbidden('You are not allowed to delete this listing');
    }
    await propertyRepository.deleteById(id);
    return { success: true };
  },
};

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
