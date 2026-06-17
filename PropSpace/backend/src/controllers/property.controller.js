import { propertyService } from '../services/property.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const propertyController = {
  list: asyncHandler(async (req, res) => {
    const result = await propertyService.list(req.query);
    res.status(200).json(result);
  }),

  getOne: asyncHandler(async (req, res) => {
    const property = await propertyService.getById(req.params.id);
    res.status(200).json({ property });
  }),

  listMine: asyncHandler(async (req, res) => {
    const properties = await propertyService.listMine(req.userId);
    res.status(200).json({ properties });
  }),

  create: asyncHandler(async (req, res) => {
    const property = await propertyService.create(req.userId, req.body);
    res.status(201).json({ property });
  }),

  update: asyncHandler(async (req, res) => {
    const property = await propertyService.update(req.params.id, req.userId, req.body);
    res.status(200).json({ property });
  }),

  remove: asyncHandler(async (req, res) => {
    await propertyService.remove(req.params.id, req.userId);
    res.status(200).json({ message: 'Property deleted successfully' });
  }),
};
