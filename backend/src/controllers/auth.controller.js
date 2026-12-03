const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken } = require('../utils/jwt');
const { success, error } = require('../utils/response');

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  // Only customer and entrepreneur can self-register
  if (!['customer', 'entrepreneur'].includes(role)) {
    return error(res, 'Invalid role. Must be customer or entrepreneur.', 400);
  }

  try {
    // Check duplicate email
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return error(res, 'Email already registered', 409);
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, phone)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, phone, created_at`,
      [name, email, password_hash, role, phone || null]
    );

    const user = result.rows[0];

    // If entrepreneur, create a blank profile
    if (role === 'entrepreneur') {
      await pool.query(
        `INSERT INTO entrepreneur_profiles (user_id, business_name)
         VALUES ($1, $2)`,
        [user.id, name] // default business name to user name, they'll update it
      );
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role });

    return success(res, { user, token }, 'Registration successful', 201);
  } catch (err) {
    console.error('register error:', err);
    return error(res, 'Registration failed', 500);
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      'SELECT id, name, email, password_hash, role, phone, avatar_url, is_active FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return error(res, 'Invalid email or password', 401);
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return error(res, 'Account is deactivated. Contact support.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return error(res, 'Invalid email or password', 401);
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role });

    // Don't send password hash to client
    const { password_hash, ...userData } = user;

    return success(res, { user: userData, token }, 'Login successful');
  } catch (err) {
    console.error('login error:', err);
    return error(res, 'Login failed', 500);
  }
};

// GET /api/auth/me  (requires authentication)
const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.phone, u.avatar_url, u.created_at,
              ep.id AS entrepreneur_profile_id,
              ep.business_name,
              ep.is_verified,
              ep.verification_status
       FROM users u
       LEFT JOIN entrepreneur_profiles ep ON ep.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return error(res, 'User not found', 404);
    }

    return success(res, result.rows[0]);
  } catch (err) {
    console.error('getMe error:', err);
    return error(res, 'Failed to fetch user', 500);
  }
};

module.exports = { register, login, getMe };
