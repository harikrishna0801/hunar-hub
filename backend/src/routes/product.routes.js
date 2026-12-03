const express = require('express');
const path = require('path');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validate.middleware');
const pool = require('../config/db');
const { success, error } = require('../utils/response');
const {
  getProducts, getProductById,
  getMyProducts, createProduct, updateProduct, deleteProduct,
} = require('../controllers/product.controller');

const createValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('stock_quantity').optional().isInt({ min: 0 }).withMessage('Stock quantity cannot be negative'),
  body('category_id').notEmpty().withMessage('Category is required'),
];
const updateValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('price').optional().isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('stock_quantity').optional().isInt({ min: 0 }).withMessage('Stock quantity cannot be negative'),
];

// Public
router.get('/', getProducts);
router.get('/my', authenticate, authorize('entrepreneur'), getMyProducts);
router.get('/:id', getProductById);

// Entrepreneur only
router.post('/', authenticate, authorize('entrepreneur'), createValidation, validate, createProduct);
router.put('/:id', authenticate, authorize('entrepreneur'), updateValidation, validate, updateProduct);
router.delete('/:id', authenticate, authorize('entrepreneur'), deleteProduct);

// POST /api/products/:id/images — upload product image
router.post('/:id/images', authenticate, authorize('entrepreneur'), (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return error(res, err.message, 400);
    next();
  });
}, async (req, res) => {
  if (!req.file) return error(res, 'No image file uploaded', 400);
  const { is_primary } = req.body;
  try {
    // Verify the product belongs to this entrepreneur
    const ep = await pool.query('SELECT id FROM entrepreneur_profiles WHERE user_id=$1', [req.user.id]);
    if (ep.rows.length === 0) return error(res, 'Entrepreneur profile not found', 404);
    const product = await pool.query('SELECT id FROM products WHERE id=$1 AND entrepreneur_id=$2', [req.params.id, ep.rows[0].id]);
    if (product.rows.length === 0) return error(res, 'Product not found', 404);

    // If making primary, unset all others
    if (is_primary === 'true' || is_primary === true) {
      await pool.query('UPDATE product_images SET is_primary=false WHERE product_id=$1', [req.params.id]);
    }

    const imageUrl = `/uploads/products/${req.file.filename}`;
    const result = await pool.query(
      'INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1,$2,$3) RETURNING *',
      [req.params.id, imageUrl, is_primary === 'true' || is_primary === true]
    );
    return success(res, result.rows[0], 'Image uploaded', 201);
  } catch (err) {
    console.error('uploadImage error:', err);
    return error(res, 'Failed to upload image', 500);
  }
});

// DELETE /api/products/:id/images/:imageId
router.delete('/:id/images/:imageId', authenticate, authorize('entrepreneur'), async (req, res) => {
  try {
    const ep = await pool.query('SELECT id FROM entrepreneur_profiles WHERE user_id=$1', [req.user.id]);
    if (ep.rows.length === 0) return error(res, 'Not found', 404);
    const result = await pool.query(
      `DELETE FROM product_images pi USING products p
       WHERE pi.id=$1 AND pi.product_id=p.id AND p.entrepreneur_id=$2 RETURNING pi.id, pi.image_url`,
      [req.params.imageId, ep.rows[0].id]
    );
    if (result.rows.length === 0) return error(res, 'Image not found', 404);
    return success(res, {}, 'Image deleted');
  } catch (err) {
    console.error('deleteImage error:', err);
    return error(res, 'Failed to delete image', 500);
  }
});

// PATCH /api/products/:id/images/:imageId/primary
router.patch('/:id/images/:imageId/primary', authenticate, authorize('entrepreneur'), async (req, res) => {
  try {
    const ep = await pool.query('SELECT id FROM entrepreneur_profiles WHERE user_id=$1', [req.user.id]);
    if (ep.rows.length === 0) return error(res, 'Not found', 404);
    await pool.query('UPDATE product_images SET is_primary=false WHERE product_id=$1', [req.params.id]);
    const result = await pool.query(
      `UPDATE product_images pi SET is_primary=true
       FROM products p WHERE pi.id=$1 AND pi.product_id=p.id AND p.entrepreneur_id=$2 RETURNING pi.*`,
      [req.params.imageId, ep.rows[0].id]
    );
    if (result.rows.length === 0) return error(res, 'Image not found', 404);
    return success(res, result.rows[0], 'Primary image set');
  } catch (err) {
    return error(res, 'Failed to set primary image', 500);
  }
});

module.exports = router;
