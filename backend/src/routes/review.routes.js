const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { createReview, getEntrepreneurReviews, getMyReviews } = require('../controllers/review.controller');

// Public
router.get('/entrepreneur/:id', getEntrepreneurReviews);

// Authenticated
router.post(
  '/',
  authenticate,
  authorize('customer'),
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim().isLength({ max: 2000 }).withMessage('Comment is too long'),
  ],
  validate,
  createReview
);
router.get('/my', authenticate, authorize('customer'), getMyReviews);

module.exports = router;
