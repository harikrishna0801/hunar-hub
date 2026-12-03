const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createRequest, getCustomerRequests, getEntrepreneurRequests,
  getRequestById, updateRequestStatus, cancelRequest,
} = require('../controllers/serviceRequest.controller');

router.use(authenticate);

// Customer routes
router.post(
  '/',
  authorize('customer'),
  [
    body('service_id').notEmpty().withMessage('service_id is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('budget').optional().isFloat({ min: 0 }).withMessage('Budget cannot be negative'),
  ],
  validate,
  createRequest
);
router.get('/customer', authorize('customer'), getCustomerRequests);
router.patch('/:id/cancel', authorize('customer'), cancelRequest);

// Entrepreneur routes
router.get('/entrepreneur', authorize('entrepreneur'), getEntrepreneurRequests);
router.patch(
  '/:id/status',
  authorize('entrepreneur'),
  [body('status').notEmpty().withMessage('status is required')],
  validate,
  updateRequestStatus
);

// Shared (own parties + admin)
router.get('/:id', getRequestById);

module.exports = router;
