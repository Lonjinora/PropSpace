import { Router } from 'express';
import { body, param } from 'express-validator';
import { propertyController } from '../controllers/property.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { PROPERTY_TYPES, LISTING_PURPOSES } from '../models/Property.js';

const router = Router();

const idRule = [param('id').isMongoId().withMessage('Invalid property id')];

const createRules = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3-120 characters'),
  body('description').trim().isLength({ min: 10, max: 4000 }).withMessage('Description must be at least 10 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('propertyType').isIn(PROPERTY_TYPES).withMessage(`Property type must be one of: ${PROPERTY_TYPES.join(', ')}`),
  body('purpose').optional().isIn(LISTING_PURPOSES).withMessage(`Purpose must be one of: ${LISTING_PURPOSES.join(', ')}`),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('country').trim().notEmpty().withMessage('Country is required'),
  body('images').optional().isArray().withMessage('Images must be an array of URLs'),
  body('images.*').optional().isURL().withMessage('Each image must be a valid URL'),
];

// Update allows partial payloads; only provided fields are validated.
const updateRules = [
  ...idRule,
  body('title').optional().trim().isLength({ min: 3, max: 120 }),
  body('description').optional().trim().isLength({ min: 10, max: 4000 }),
  body('price').optional().isFloat({ min: 0 }),
  body('propertyType').optional().isIn(PROPERTY_TYPES),
  body('purpose').optional().isIn(LISTING_PURPOSES),
  body('city').optional().trim().notEmpty(),
  body('country').optional().trim().notEmpty(),
  body('images').optional().isArray(),
  body('images.*').optional().isURL(),
];

// Public reads.
router.get('/', propertyController.list);

// Authenticated private feed. Declared before "/:id" so it is not shadowed.
router.get('/mine', requireAuth, propertyController.listMine);

router.get('/:id', validate(idRule), propertyController.getOne);

// Protected writes with server-side ownership enforcement in the service.
router.post('/', requireAuth, validate(createRules), propertyController.create);
router.put('/:id', requireAuth, validate(updateRules), propertyController.update);
router.delete('/:id', requireAuth, validate(idRule), propertyController.remove);

export default router;
