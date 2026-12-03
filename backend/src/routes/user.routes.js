const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { updateProfile, changePassword, getAddresses, addAddress, deleteAddress } = require('../controllers/user.controller');

router.use(authenticate);

router.put(
  '/me',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('phone').optional().trim().notEmpty().withMessage('Phone cannot be empty'),
  ],
  validate,
  updateProfile
);
router.put(
  '/me/password',
  [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  changePassword
);
router.get('/me/addresses', getAddresses);
router.post(
  '/me/addresses',
  [
    body('street').trim().notEmpty().withMessage('Street is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('state').trim().notEmpty().withMessage('State is required'),
    body('pincode').trim().notEmpty().withMessage('Pincode is required'),
  ],
  validate,
  addAddress
);
router.delete('/me/addresses/:id', deleteAddress);

module.exports = router;
