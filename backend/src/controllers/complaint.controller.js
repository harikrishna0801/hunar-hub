const pool = require('../config/db');
const { success, error } = require('../utils/response');

// POST /api/complaints  — customer or entrepreneur files a complaint
const createComplaint = async (req, res) => {
  const { reference_id, reference_type, description } = req.body;

  if (!reference_id || !reference_type || !description) {
    return error(res, 'reference_id, reference_type, and description are required', 400);
  }
  if (!['service_request', 'order'].includes(reference_type)) {
    return error(res, 'reference_type must be service_request or order', 400);
  }

  try {
    // Verify the reference actually involves the complainant, and derive
    // against_id server-side (the other party on the order/request) —
    // never trust the client for who the complaint targets.
    const table = reference_type === 'order' ? 'orders' : 'service_requests';
    const check = await pool.query(
      `SELECT r.customer_id, ep.user_id AS entrepreneur_user_id
       FROM ${table} r
       JOIN entrepreneur_profiles ep ON ep.id = r.entrepreneur_id
       WHERE r.id = $1 AND (r.customer_id = $2 OR ep.user_id = $2)`,
      [reference_id, req.user.id]
    );
    if (check.rows.length === 0) {
      return error(res, `${reference_type === 'order' ? 'Order' : 'Service request'} not found or not associated with your account`, 403);
    }

    const { customer_id, entrepreneur_user_id } = check.rows[0];
    const against_id = req.user.id === customer_id ? entrepreneur_user_id : customer_id;

    const result = await pool.query(
      `INSERT INTO complaints (complainant_id, against_id, reference_id, reference_type, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, against_id, reference_id, reference_type, description]
    );
    return success(res, result.rows[0], 'Complaint submitted', 201);
  } catch (err) {
    console.error('createComplaint error:', err);
    return error(res, 'Failed to submit complaint', 500);
  }
};

// GET /api/complaints/my  — logged-in user's filed complaints
const getMyComplaints = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name AS against_name
       FROM complaints c
       JOIN users u ON u.id = c.against_id
       WHERE c.complainant_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getMyComplaints error:', err);
    return error(res, 'Failed to fetch complaints', 500);
  }
};

module.exports = { createComplaint, getMyComplaints };
