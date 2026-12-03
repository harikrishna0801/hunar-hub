const pool = require('../config/db');
const { success, error } = require('../utils/response');

// POST /api/reviews  — customer submits review
const createReview = async (req, res) => {
  const { product_id, service_request_id, rating, comment } = req.body;

  if (!product_id && !service_request_id) {
    return error(res, 'Either product_id or service_request_id is required', 400);
  }
  if (product_id && service_request_id) {
    return error(res, 'Provide only one of product_id or service_request_id', 400);
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return error(res, 'Rating must be an integer between 1 and 5', 400);
  }

  try {
    // Verify the transaction is completed before allowing review, and derive
    // entrepreneur_id server-side from the order/request — never trust the client for this.
    let entrepreneurId;

    if (product_id) {
      const orderCheck = await pool.query(
        `SELECT p.entrepreneur_id FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
         JOIN products p ON p.id = oi.product_id
         WHERE oi.product_id = $1 AND o.customer_id = $2 AND o.status = 'completed'
         LIMIT 1`,
        [product_id, req.user.id]
      );
      if (orderCheck.rows.length === 0) {
        return error(res, 'You can only review products from completed orders', 403);
      }
      entrepreneurId = orderCheck.rows[0].entrepreneur_id;
    }

    if (service_request_id) {
      const srCheck = await pool.query(
        `SELECT entrepreneur_id FROM service_requests
         WHERE id = $1 AND customer_id = $2 AND status = 'completed'`,
        [service_request_id, req.user.id]
      );
      if (srCheck.rows.length === 0) {
        return error(res, 'You can only review completed service requests', 403);
      }
      entrepreneurId = srCheck.rows[0].entrepreneur_id;
    }

    const result = await pool.query(
      `INSERT INTO reviews (customer_id, entrepreneur_id, product_id, service_request_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, entrepreneurId, product_id || null, service_request_id || null, rating, comment || null]
    );
    return success(res, result.rows[0], 'Review submitted', 201);
  } catch (err) {
    if (err.code === '23505') return error(res, 'You have already reviewed this', 409);
    console.error('createReview error:', err);
    return error(res, 'Failed to submit review', 500);
  }
};

// GET /api/reviews/entrepreneur/:id  — all reviews for an entrepreneur
const getEntrepreneurReviews = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name AS customer_name, u.avatar_url AS customer_avatar,
              p.name AS product_name,
              s.name AS service_name
       FROM reviews r
       JOIN users u ON u.id = r.customer_id
       LEFT JOIN products p ON p.id = r.product_id
       LEFT JOIN service_requests sr ON sr.id = r.service_request_id
       LEFT JOIN services s ON s.id = sr.service_id
       WHERE r.entrepreneur_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    const stats = await pool.query(
      `SELECT ROUND(AVG(rating)::numeric, 1) AS avg_rating, COUNT(*) AS total
       FROM reviews WHERE entrepreneur_id = $1`,
      [req.params.id]
    );

    return success(res, { reviews: result.rows, stats: stats.rows[0] });
  } catch (err) {
    console.error('getEntrepreneurReviews error:', err);
    return error(res, 'Failed to fetch reviews', 500);
  }
};

// GET /api/reviews/my  — customer's own reviews
const getMyReviews = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, ep.business_name,
              p.name AS product_name,
              s.name AS service_name
       FROM reviews r
       JOIN entrepreneur_profiles ep ON ep.id = r.entrepreneur_id
       LEFT JOIN products p ON p.id = r.product_id
       LEFT JOIN service_requests sr ON sr.id = r.service_request_id
       LEFT JOIN services s ON s.id = sr.service_id
       WHERE r.customer_id = $1
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getMyReviews error:', err);
    return error(res, 'Failed to fetch reviews', 500);
  }
};

module.exports = { createReview, getEntrepreneurReviews, getMyReviews };
