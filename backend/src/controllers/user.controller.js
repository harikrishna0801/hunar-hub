const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { success, error } = require('../utils/response');

// PUT /api/users/me  — update own profile
const updateProfile = async (req, res) => {
  const { name, phone } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           updated_at = now()
       WHERE id = $3
       RETURNING id, name, email, phone, avatar_url, role`,
      [name, phone, req.user.id]
    );
    return success(res, result.rows[0], 'Profile updated');
  } catch (err) {
    console.error('updateProfile error:', err);
    return error(res, 'Failed to update profile', 500);
  }
};

// PUT /api/users/me/password  — change password
const changePassword = async (req, res) => {
  const { current_password, new_password } = req.body;
  try {
    const result = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );
    const isMatch = await bcrypt.compare(current_password, result.rows[0].password_hash);
    if (!isMatch) return error(res, 'Current password is incorrect', 400);

    const hash = await bcrypt.hash(new_password, 10);
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2',
      [hash, req.user.id]
    );
    return success(res, {}, 'Password changed');
  } catch (err) {
    console.error('changePassword error:', err);
    return error(res, 'Failed to change password', 500);
  }
};

// GET /api/users/me/addresses
const getAddresses = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC',
      [req.user.id]
    );
    return success(res, result.rows);
  } catch (err) {
    return error(res, 'Failed to fetch addresses', 500);
  }
};

// POST /api/users/me/addresses
const addAddress = async (req, res) => {
  const { label, street, city, state, pincode, is_default } = req.body;
  try {
    if (is_default) {
      await pool.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [req.user.id]
      );
    }
    const result = await pool.query(
      `INSERT INTO addresses (user_id, label, street, city, state, pincode, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.user.id, label, street, city, state, pincode, is_default || false]
    );
    return success(res, result.rows[0], 'Address added', 201);
  } catch (err) {
    return error(res, 'Failed to add address', 500);
  }
};

// DELETE /api/users/me/addresses/:id
const deleteAddress = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return error(res, 'Address not found', 404);
    return success(res, {}, 'Address deleted');
  } catch (err) {
    return error(res, 'Failed to delete address', 500);
  }
};

module.exports = { updateProfile, changePassword, getAddresses, addAddress, deleteAddress };
