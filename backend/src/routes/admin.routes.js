const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  getAnalytics,
  getUsers, toggleUserStatus,
  getEntrepreneurs, verifyEntrepreneur,
  getCategories, createCategory, updateCategory, deleteCategory,
  createSkill, updateSkill, deleteSkill,
  getAllOrders, getAllServiceRequests, getAllReviews, deleteReview,
  getComplaints, updateComplaint,
} = require('../controllers/admin.controller');

router.use(authenticate, authorize('admin'));

// Analytics
router.get('/analytics', getAnalytics);

// Users
router.get('/users', getUsers);
router.patch('/users/:id/toggle', toggleUserStatus);

// Entrepreneurs
router.get('/entrepreneurs', getEntrepreneurs);
router.patch(
  '/entrepreneurs/:id/verify',
  [body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected')],
  validate,
  verifyEntrepreneur
);

// Categories
router.get('/categories', getCategories);
router.post(
  '/categories',
  [
    body('name').trim().notEmpty().withMessage('name is required'),
    body('slug').trim().notEmpty().withMessage('slug is required'),
  ],
  validate,
  createCategory
);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Skills
router.post(
  '/skills',
  [
    body('category_id').notEmpty().withMessage('category_id is required'),
    body('name').trim().notEmpty().withMessage('name is required'),
  ],
  validate,
  createSkill
);
router.put('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// Orders monitoring
router.get('/orders', getAllOrders);

// Service requests monitoring
router.get('/service-requests', getAllServiceRequests);

// Reviews
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);

// Complaints
router.get('/complaints', getComplaints);
router.patch(
  '/complaints/:id',
  [body('status').isIn(['open', 'under_review', 'resolved', 'dismissed']).withMessage('Invalid complaint status')],
  validate,
  updateComplaint
);

module.exports = router;
