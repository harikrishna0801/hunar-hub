const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { success, error } = require('../utils/response');

// GET /api/categories  — public
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    return success(res, result.rows);
  } catch (err) {
    return error(res, 'Failed to fetch categories', 500);
  }
});

// GET /api/categories/:id/skills  — public
router.get('/:id/skills', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM skills WHERE category_id = $1 ORDER BY name',
      [req.params.id]
    );
    return success(res, result.rows);
  } catch (err) {
    return error(res, 'Failed to fetch skills', 500);
  }
});

module.exports = router;
