const pool = require('../config/db');
const { success, error } = require('../utils/response');

// GET /api/services?entrepreneur_id=&category_id=  (public)
const getServices = async (req, res) => {
  const { entrepreneur_id, category_id } = req.query;
  const conditions = [];
  const params = [];

  if (entrepreneur_id) {
    params.push(entrepreneur_id);
    conditions.push(`s.entrepreneur_id = $${params.length}`);
  }
  if (category_id) {
    params.push(category_id);
    conditions.push(`s.category_id = $${params.length}`);
  }
  // Customers only see available services
  conditions.push('s.is_available = true');

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT s.*, c.name AS category_name, ep.business_name
       FROM services s
       JOIN categories c ON c.id = s.category_id
       JOIN entrepreneur_profiles ep ON ep.id = s.entrepreneur_id
       ${where}
       ORDER BY s.created_at DESC`,
      params
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getServices error:', err);
    return error(res, 'Failed to fetch services', 500);
  }
};

// GET /api/services/:id  (public)
const getServiceById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, c.name AS category_name, ep.business_name, ep.city
       FROM services s
       JOIN categories c ON c.id = s.category_id
       JOIN entrepreneur_profiles ep ON ep.id = s.entrepreneur_id
       WHERE s.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Service not found', 404);
    return success(res, result.rows[0]);
  } catch (err) {
    console.error('getServiceById error:', err);
    return error(res, 'Failed to fetch service', 500);
  }
};

// GET /api/services/my  (entrepreneur only)
const getMyServices = async (req, res) => {
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      `SELECT s.*, c.name AS category_name
       FROM services s
       JOIN categories c ON c.id = s.category_id
       WHERE s.entrepreneur_id = $1
       ORDER BY s.created_at DESC`,
      [ep.rows[0].id]
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getMyServices error:', err);
    return error(res, 'Failed to fetch services', 500);
  }
};

// POST /api/services  (entrepreneur only)
const createService = async (req, res) => {
  const { category_id, name, description, price, estimated_time, estimated_time_unit } = req.body;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      `INSERT INTO services
         (entrepreneur_id, category_id, name, description, price, estimated_time, estimated_time_unit)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [ep.rows[0].id, category_id, name, description, price, estimated_time, estimated_time_unit || 'days']
    );
    return success(res, result.rows[0], 'Service created', 201);
  } catch (err) {
    console.error('createService error:', err);
    return error(res, 'Failed to create service', 500);
  }
};

// PUT /api/services/:id  (entrepreneur only — own services)
const updateService = async (req, res) => {
  const { name, description, price, estimated_time, estimated_time_unit, is_available } = req.body;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      `UPDATE services
       SET name                = COALESCE($1, name),
           description         = COALESCE($2, description),
           price               = COALESCE($3, price),
           estimated_time      = COALESCE($4, estimated_time),
           estimated_time_unit = COALESCE($5, estimated_time_unit),
           is_available        = COALESCE($6, is_available),
           updated_at          = now()
       WHERE id = $7 AND entrepreneur_id = $8
       RETURNING *`,
      [name, description, price, estimated_time, estimated_time_unit, is_available, req.params.id, ep.rows[0].id]
    );
    if (result.rows.length === 0) return error(res, 'Service not found', 404);
    return success(res, result.rows[0], 'Service updated');
  } catch (err) {
    console.error('updateService error:', err);
    return error(res, 'Failed to update service', 500);
  }
};

// DELETE /api/services/:id  (entrepreneur only)
const deleteService = async (req, res) => {
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      'DELETE FROM services WHERE id = $1 AND entrepreneur_id = $2 RETURNING id',
      [req.params.id, ep.rows[0].id]
    );
    if (result.rows.length === 0) return error(res, 'Service not found', 404);
    return success(res, {}, 'Service deleted');
  } catch (err) {
    console.error('deleteService error:', err);
    return error(res, 'Failed to delete service', 500);
  }
};

module.exports = { getServices, getServiceById, getMyServices, createService, updateService, deleteService };
