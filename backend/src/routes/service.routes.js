const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  getServices, getServiceById,
  getMyServices, createService, updateService, deleteService,
} = require('../controllers/service.controller');

const createValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('category_id').notEmpty().withMessage('Category is required'),
  body('estimated_time').optional().isInt({ min: 1 }).withMessage('Estimated time must be a positive number'),
];
const updateValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('price').optional().isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('estimated_time').optional().isInt({ min: 1 }).withMessage('Estimated time must be a positive number'),
];

// Public
router.get('/', getServices);
router.get('/my', authenticate, authorize('entrepreneur'), getMyServices);
router.get('/:id', getServiceById);

// Entrepreneur only
router.post('/', authenticate, authorize('entrepreneur'), createValidation, validate, createService);
router.put('/:id', authenticate, authorize('entrepreneur'), updateValidation, validate, updateService);
router.delete('/:id', authenticate, authorize('entrepreneur'), deleteService);

module.exports = router;
