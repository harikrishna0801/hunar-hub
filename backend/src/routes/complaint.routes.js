const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { createComplaint, getMyComplaints } = require('../controllers/complaint.controller');

router.use(authenticate);

router.post(
  '/',
  [
    body('reference_id').notEmpty().withMessage('reference_id is required'),
    body('reference_type').isIn(['service_request', 'order']).withMessage('reference_type must be service_request or order'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  validate,
  createComplaint
);
router.get('/my', getMyComplaints);

module.exports = router;
