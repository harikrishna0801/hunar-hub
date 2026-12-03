const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require('../controllers/cart.controller');

router.use(authenticate, authorize('customer'));

router.get('/', getCart);
router.post(
  '/items',
  [
    body('product_id').notEmpty().withMessage('product_id is required'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  ],
  validate,
  addToCart
);
router.put(
  '/items/:itemId',
  [body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')],
  validate,
  updateCartItem
);
router.delete('/items/:itemId', removeCartItem);
router.delete('/', clearCart);

module.exports = router;
