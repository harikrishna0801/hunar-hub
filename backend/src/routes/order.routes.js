const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  checkout, getCustomerOrders, getEntrepreneurOrders,
  updateOrderStatus, cancelOrder, getEarnings,
} = require('../controllers/order.controller');

router.use(authenticate);

// Customer
router.post('/checkout', authorize('customer'), checkout);
router.get('/customer', authorize('customer'), getCustomerOrders);
router.patch('/:id/cancel', authorize('customer'), cancelOrder);

// Entrepreneur
router.get('/entrepreneur', authorize('entrepreneur'), getEntrepreneurOrders);
router.get('/entrepreneur/earnings', authorize('entrepreneur'), getEarnings);
router.patch(
  '/:id/status',
  authorize('entrepreneur'),
  [body('status').notEmpty().withMessage('status is required')],
  validate,
  updateOrderStatus
);

module.exports = router;
