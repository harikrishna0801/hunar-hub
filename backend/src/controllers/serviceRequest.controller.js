const pool = require('../config/db');
const { success, error } = require('../utils/response');

// POST /api/service-requests  — customer creates request
const createRequest = async (req, res) => {
  const { service_id, description, budget, scheduled_date } = req.body;
  try {
    // Get service and validate it's available
    const svc = await pool.query(
      'SELECT id, entrepreneur_id, is_available FROM services WHERE id = $1',
      [service_id]
    );
    if (svc.rows.length === 0) return error(res, 'Service not found', 404);
    if (!svc.rows[0].is_available) return error(res, 'This service is currently unavailable', 400);

    const result = await pool.query(
      `INSERT INTO service_requests
         (customer_id, entrepreneur_id, service_id, description, budget, scheduled_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, svc.rows[0].entrepreneur_id, service_id, description, budget || null, scheduled_date || null]
    );
    return success(res, result.rows[0], 'Service request submitted', 201);
  } catch (err) {
    console.error('createRequest error:', err);
    return error(res, 'Failed to create request', 500);
  }
};

// GET /api/service-requests/customer  — customer's own requests
const getCustomerRequests = async (req, res) => {
  const { status } = req.query;
  const params = [req.user.id];
  let statusFilter = '';
  if (status) {
    params.push(status);
    statusFilter = `AND sr.status = $${params.length}`;
  }

  try {
    const result = await pool.query(
      `SELECT sr.*, s.name AS service_name, s.price AS service_price,
              ep.business_name, u.name AS entrepreneur_name
       FROM service_requests sr
       JOIN services s ON s.id = sr.service_id
       JOIN entrepreneur_profiles ep ON ep.id = sr.entrepreneur_id
       JOIN users u ON u.id = ep.user_id
       WHERE sr.customer_id = $1 ${statusFilter}
       ORDER BY sr.created_at DESC`,
      params
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getCustomerRequests error:', err);
    return error(res, 'Failed to fetch requests', 500);
  }
};

// GET /api/service-requests/entrepreneur  — entrepreneur's incoming requests
const getEntrepreneurRequests = async (req, res) => {
  const { status } = req.query;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const params = [ep.rows[0].id];
    let statusFilter = '';
    if (status) {
      params.push(status);
      statusFilter = `AND sr.status = $${params.length}`;
    }

    const result = await pool.query(
      `SELECT sr.*, s.name AS service_name,
              u.name AS customer_name, u.phone AS customer_phone
       FROM service_requests sr
       JOIN services s ON s.id = sr.service_id
       JOIN users u ON u.id = sr.customer_id
       WHERE sr.entrepreneur_id = $1 ${statusFilter}
       ORDER BY sr.created_at DESC`,
      params
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getEntrepreneurRequests error:', err);
    return error(res, 'Failed to fetch requests', 500);
  }
};

// GET /api/service-requests/:id  — single request detail
const getRequestById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sr.*, s.name AS service_name, s.price,
              ep.business_name,
              u.name AS customer_name, u.phone AS customer_phone
       FROM service_requests sr
       JOIN services s ON s.id = sr.service_id
       JOIN entrepreneur_profiles ep ON ep.id = sr.entrepreneur_id
       JOIN users u ON u.id = sr.customer_id
       WHERE sr.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Request not found', 404);

    const req_data = result.rows[0];
    // Only the customer or entrepreneur involved can see it
    if (req_data.customer_id !== req.user.id) {
      const ep = await pool.query(
        'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
        [req.user.id]
      );
      if (ep.rows.length === 0 || ep.rows[0].id !== req_data.entrepreneur_id) {
        if (req.user.role !== 'admin') return error(res, 'Access denied', 403);
      }
    }

    return success(res, req_data);
  } catch (err) {
    console.error('getRequestById error:', err);
    return error(res, 'Failed to fetch request', 500);
  }
};

// PATCH /api/service-requests/:id/status  — entrepreneur updates status
const updateRequestStatus = async (req, res) => {
  const { status, response_note } = req.body;
  const validTransitions = {
    pending: ['accepted', 'rejected'],
    accepted: ['in_progress'],
    in_progress: ['completed'],
  };

  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const current = await pool.query(
      'SELECT status FROM service_requests WHERE id = $1 AND entrepreneur_id = $2',
      [req.params.id, ep.rows[0].id]
    );
    if (current.rows.length === 0) return error(res, 'Request not found', 404);

    const currentStatus = current.rows[0].status;
    if (!validTransitions[currentStatus]?.includes(status)) {
      return error(res, `Cannot transition from ${currentStatus} to ${status}`, 400);
    }

    const result = await pool.query(
      `UPDATE service_requests
       SET status = $1, response_note = COALESCE($2, response_note), updated_at = now()
       WHERE id = $3
       RETURNING *`,
      [status, response_note || null, req.params.id]
    );
    return success(res, result.rows[0], `Request ${status}`);
  } catch (err) {
    console.error('updateRequestStatus error:', err);
    return error(res, 'Failed to update status', 500);
  }
};

// PATCH /api/service-requests/:id/cancel  — customer cancels
const cancelRequest = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE service_requests
       SET status = 'cancelled', updated_at = now()
       WHERE id = $1 AND customer_id = $2 AND status IN ('pending', 'accepted')
       RETURNING *`,
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return error(res, 'Cannot cancel this request', 400);
    return success(res, result.rows[0], 'Request cancelled');
  } catch (err) {
    console.error('cancelRequest error:', err);
    return error(res, 'Failed to cancel request', 500);
  }
};

module.exports = {
  createRequest,
  getCustomerRequests,
  getEntrepreneurRequests,
  getRequestById,
  updateRequestStatus,
  cancelRequest,
};
