const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const {
  getAllEntrepreneurs, getEntrepreneurById,
  getMyProfile, updateMyProfile,
  addSkill, removeSkill,
} = require('../controllers/entrepreneur.controller');

// Public
router.get('/', getAllEntrepreneurs);
router.get('/:id', getEntrepreneurById);

// Entrepreneur only
router.get('/me/profile', authenticate, authorize('entrepreneur'), getMyProfile);
router.put('/me/profile', authenticate, authorize('entrepreneur'), updateMyProfile);
router.post('/me/skills', authenticate, authorize('entrepreneur'), addSkill);
router.delete('/me/skills/:skillId', authenticate, authorize('entrepreneur'), removeSkill);

module.exports = router;
