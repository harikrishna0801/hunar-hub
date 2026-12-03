const pool = require('../config/db');
const { success, error } = require('../utils/response');
const { parsePagination } = require('../utils/pagination');

// ── Analytics ────────────────────────────────────────────────

const getAnalytics = async (req, res) => {
  try {
    const [users, entrepreneurs, orders, requests, reviews, complaints, products, earnings] = await Promise.all([
      pool.query(`SELECT COUNT(*) AS total_users,
        COUNT(*) FILTER (WHERE role='customer') AS total_customers,
        COUNT(*) FILTER (WHERE role='entrepreneur') AS total_entrepreneurs,
        COUNT(*) FILTER (WHERE is_active=true) AS active_users FROM users`),
      pool.query(`SELECT COUNT(*) AS total_profiles,
        COUNT(*) FILTER (WHERE is_verified=true) AS verified,
        COUNT(*) FILTER (WHERE verification_status='pending') AS pending_verification,
        COUNT(*) FILTER (WHERE verification_status='rejected') AS rejected FROM entrepreneur_profiles`),
      pool.query(`SELECT COUNT(*) AS total_orders,
        COUNT(*) FILTER (WHERE status='completed') AS completed_orders,
        COUNT(*) FILTER (WHERE status='cancelled') AS cancelled_orders,
        COUNT(*) FILTER (WHERE status IN ('placed','confirmed','processing')) AS pending_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE status='completed'),0) AS total_revenue,
        ROUND(COALESCE(AVG(total_amount) FILTER (WHERE status='completed'),0)::numeric,2) AS avg_order_value FROM orders`),
      pool.query(`SELECT COUNT(*) AS total_requests,
        COUNT(*) FILTER (WHERE status='completed') AS completed_requests,
        COUNT(*) FILTER (WHERE status='pending') AS pending_requests,
        COUNT(*) FILTER (WHERE status='accepted') AS accepted_requests,
        COUNT(*) FILTER (WHERE status='rejected') AS rejected_requests,
        CASE WHEN COUNT(*) FILTER (WHERE status NOT IN ('cancelled'))>0
          THEN ROUND(COUNT(*) FILTER (WHERE status='completed')::numeric /
            NULLIF(COUNT(*) FILTER (WHERE status NOT IN ('cancelled')),0)*100,1)
          ELSE 0 END AS conversion_rate FROM service_requests`),
      pool.query(`SELECT ROUND(AVG(rating)::numeric,1) AS platform_avg_rating,
        COUNT(*) AS total_reviews FROM reviews`),
      pool.query(`SELECT COUNT(*) AS total_complaints,
        COUNT(*) FILTER (WHERE status='open') AS open_complaints,
        COUNT(*) FILTER (WHERE status='under_review') AS under_review,
        COUNT(*) FILTER (WHERE status='resolved') AS resolved FROM complaints`),
      pool.query(`SELECT COUNT(*) AS total_products,
        COUNT(*) FILTER (WHERE is_available=true) AS active_products FROM products`),
      pool.query(`SELECT COALESCE(AVG(ep_total),0) AS avg_entrepreneur_earnings FROM
        (SELECT entrepreneur_id, SUM(total_amount) AS ep_total FROM orders
        WHERE status='completed' GROUP BY entrepreneur_id) sub`),
    ]);
    return success(res, {
      users: users.rows[0],
      entrepreneurs: entrepreneurs.rows[0],
      orders: orders.rows[0],
      service_requests: requests.rows[0],
      reviews: reviews.rows[0],
      complaints: complaints.rows[0],
      products: products.rows[0],
      avg_entrepreneur_earnings: parseFloat(earnings.rows[0].avg_entrepreneur_earnings || 0).toFixed(2),
    });
  } catch (err) {
    console.error('getAnalytics error:', err);
    return error(res, 'Failed to fetch analytics', 500);
  }
};

// GET /api/stats/platform — public, homepage-safe subset of analytics
const getPublicStats = async (req, res) => {
  try {
    const [entrepreneurs, orders, products, reviews] = await Promise.all([
      pool.query(`SELECT COUNT(*) FILTER (WHERE is_verified=true) AS verified FROM entrepreneur_profiles`),
      pool.query(`SELECT COUNT(*) FILTER (WHERE status='completed') AS completed_orders FROM orders`),
      pool.query(`SELECT COUNT(*) AS total_products FROM products WHERE is_available=true`),
      pool.query(`SELECT ROUND(AVG(rating)::numeric,1) AS platform_avg_rating FROM reviews`),
    ]);
    return success(res, {
      entrepreneurs: entrepreneurs.rows[0],
      orders: orders.rows[0],
      products: products.rows[0],
      reviews: reviews.rows[0],
    });
  } catch (err) {
    console.error('getPublicStats error:', err);
    return error(res, 'Failed to fetch stats', 500);
  }
};

// ── Users ────────────────────────────────────────────────────

const getUsers = async (req, res) => {
  const { role, search } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const params = [];
  const conditions = [];
  if (role && role !== 'all') { params.push(role); conditions.push(`role = $${params.length}`); }
  if (search) { params.push(`%${search}%`); conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length})`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);
  try {
    const [result, countResult] = await Promise.all([
      pool.query(`SELECT id, name, email, role, phone, is_active, created_at FROM users ${where} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`, params),
      pool.query(`SELECT COUNT(*) FROM users ${where}`, params.slice(0, -2)),
    ]);
    return success(res, { users: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    console.error('getUsers error:', err);
    return error(res, 'Failed to fetch users', 500);
  }
};

const toggleUserStatus = async (req, res) => {
  if (req.params.id === req.user.id) return error(res, 'Cannot deactivate your own account', 400);
  try {
    const result = await pool.query(
      `UPDATE users SET is_active = NOT is_active, updated_at = now()
       WHERE id = $1 AND role != 'admin' RETURNING id, name, email, is_active`,
      [req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'User not found or cannot modify admin', 404);
    return success(res, result.rows[0], `User ${result.rows[0].is_active ? 'activated' : 'deactivated'}`);
  } catch (err) {
    console.error('toggleUserStatus error:', err);
    return error(res, 'Failed to update user', 500);
  }
};

// ── Entrepreneurs ────────────────────────────────────────────

const getEntrepreneurs = async (req, res) => {
  const { verification_status, search } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const params = [];
  const conditions = [];
  if (verification_status && verification_status !== 'all') { params.push(verification_status); conditions.push(`ep.verification_status = $${params.length}`); }
  if (search) { params.push(`%${search}%`); conditions.push(`(ep.business_name ILIKE $${params.length} OR u.name ILIKE $${params.length} OR u.email ILIKE $${params.length})`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);
  try {
    const [result, countResult] = await Promise.all([
      pool.query(`SELECT ep.*, u.name, u.email, u.phone,
        ROUND(AVG(r.rating)::numeric,1) AS avg_rating, COUNT(DISTINCT r.id) AS total_reviews
        FROM entrepreneur_profiles ep
        JOIN users u ON u.id = ep.user_id
        LEFT JOIN reviews r ON r.entrepreneur_id = ep.id
        ${where} GROUP BY ep.id, u.name, u.email, u.phone
        ORDER BY ep.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`, params),
      pool.query(`SELECT COUNT(*) FROM entrepreneur_profiles ep JOIN users u ON u.id = ep.user_id ${where}`, params.slice(0, -2)),
    ]);
    return success(res, { entrepreneurs: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    console.error('getEntrepreneurs error:', err);
    return error(res, 'Failed to fetch entrepreneurs', 500);
  }
};

const verifyEntrepreneur = async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) return error(res, 'Status must be approved or rejected', 400);
  try {
    const result = await pool.query(
      `UPDATE entrepreneur_profiles SET verification_status=$1, is_verified=$2, updated_at=now()
       WHERE id=$3 RETURNING id, business_name, verification_status, is_verified`,
      [status, status === 'approved', req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Entrepreneur not found', 404);
    return success(res, result.rows[0], `Entrepreneur ${status}`);
  } catch (err) {
    console.error('verifyEntrepreneur error:', err);
    return error(res, 'Failed to verify entrepreneur', 500);
  }
};

// ── Categories ───────────────────────────────────────────────

const getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, COUNT(DISTINCT s.id) AS skill_count FROM categories c
       LEFT JOIN skills s ON s.category_id = c.id GROUP BY c.id ORDER BY c.name`
    );
    return success(res, result.rows);
  } catch (err) {
    return error(res, 'Failed to fetch categories', 500);
  }
};

const createCategory = async (req, res) => {
  const { name, slug, description, icon_url } = req.body;
  if (!name || !slug) return error(res, 'name and slug are required', 400);
  try {
    const result = await pool.query(
      `INSERT INTO categories (name, slug, description, icon_url) VALUES ($1,$2,$3,$4) RETURNING *`,
      [name, slug, description || null, icon_url || null]
    );
    return success(res, result.rows[0], 'Category created', 201);
  } catch (err) {
    if (err.code === '23505') return error(res, 'Category name or slug already exists', 409);
    console.error('createCategory error:', err);
    return error(res, 'Failed to create category', 500);
  }
};

const updateCategory = async (req, res) => {
  const { name, slug, description, icon_url } = req.body;
  try {
    const result = await pool.query(
      `UPDATE categories SET
        name=COALESCE($1,name), slug=COALESCE($2,slug),
        description=COALESCE($3,description), icon_url=COALESCE($4,icon_url)
       WHERE id=$5 RETURNING *`,
      [name, slug, description, icon_url, req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Category not found', 404);
    return success(res, result.rows[0], 'Category updated');
  } catch (err) {
    if (err.code === '23505') return error(res, 'Name or slug already exists', 409);
    console.error('updateCategory error:', err);
    return error(res, 'Failed to update category', 500);
  }
};

const deleteCategory = async (req, res) => {
  try {
    // Check if anything uses this category
    const used = await pool.query(
      `SELECT 1 FROM services WHERE category_id=$1 UNION ALL
       SELECT 1 FROM products WHERE category_id=$1 LIMIT 1`,
      [req.params.id]
    );
    if (used.rows.length > 0) {
      return error(res, 'Category is in use by services or products and cannot be deleted', 409);
    }
    const result = await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return error(res, 'Category not found', 404);
    return success(res, {}, 'Category deleted');
  } catch (err) {
    console.error('deleteCategory error:', err);
    return error(res, 'Failed to delete category', 500);
  }
};

// ── Skills ───────────────────────────────────────────────────

const createSkill = async (req, res) => {
  const { category_id, name, description } = req.body;
  if (!category_id || !name) return error(res, 'category_id and name are required', 400);
  try {
    const result = await pool.query(
      'INSERT INTO skills (category_id, name, description) VALUES ($1,$2,$3) RETURNING *',
      [category_id, name, description || null]
    );
    return success(res, result.rows[0], 'Skill created', 201);
  } catch (err) {
    if (err.code === '23505') return error(res, 'Skill already exists in this category', 409);
    return error(res, 'Failed to create skill', 500);
  }
};

const updateSkill = async (req, res) => {
  const { name, description } = req.body;
  try {
    const result = await pool.query(
      `UPDATE skills SET name=COALESCE($1,name), description=COALESCE($2,description)
       WHERE id=$3 RETURNING *`,
      [name, description, req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Skill not found', 404);
    return success(res, result.rows[0], 'Skill updated');
  } catch (err) {
    if (err.code === '23505') return error(res, 'Skill name already exists in this category', 409);
    return error(res, 'Failed to update skill', 500);
  }
};

const deleteSkill = async (req, res) => {
  try {
    // Remove from entrepreneur_skills first
    await pool.query('DELETE FROM entrepreneur_skills WHERE skill_id=$1', [req.params.id]);
    const result = await pool.query('DELETE FROM skills WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return error(res, 'Skill not found', 404);
    return success(res, {}, 'Skill deleted');
  } catch (err) {
    console.error('deleteSkill error:', err);
    return error(res, 'Failed to delete skill', 500);
  }
};

// ── Orders (admin monitor) ───────────────────────────────────

const getAllOrders = async (req, res) => {
  const { status, search } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const params = [];
  const conditions = [];
  if (status && status !== 'all') { params.push(status); conditions.push(`o.status = $${params.length}`); }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(u_c.name ILIKE $${params.length} OR ep.business_name ILIKE $${params.length})`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);
  try {
    const result = await pool.query(
      `SELECT o.id, o.status, o.total_amount, o.created_at, o.notes,
              u_c.name AS customer_name, u_c.email AS customer_email,
              ep.business_name, ep.id AS entrepreneur_profile_id,
              json_agg(json_build_object('name',p.name,'quantity',oi.quantity,'unit_price',oi.unit_price)) AS items
       FROM orders o
       JOIN users u_c ON u_c.id = o.customer_id
       JOIN entrepreneur_profiles ep ON ep.id = o.entrepreneur_id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       ${where}
       GROUP BY o.id, u_c.name, u_c.email, ep.business_name, ep.id
       ORDER BY o.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT o.id) FROM orders o
       JOIN users u_c ON u_c.id = o.customer_id
       JOIN entrepreneur_profiles ep ON ep.id = o.entrepreneur_id
       ${where}`, params.slice(0, -2)
    );
    return success(res, { orders: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    console.error('getAllOrders error:', err);
    return error(res, 'Failed to fetch orders', 500);
  }
};

// ── Service Requests (admin monitor) ────────────────────────

const getAllServiceRequests = async (req, res) => {
  const { status, search } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const params = [];
  const conditions = [];
  if (status && status !== 'all') { params.push(status); conditions.push(`sr.status = $${params.length}`); }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(u_c.name ILIKE $${params.length} OR ep.business_name ILIKE $${params.length} OR s.name ILIKE $${params.length})`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);
  try {
    const result = await pool.query(
      `SELECT sr.id, sr.status, sr.description, sr.budget, sr.scheduled_date, sr.created_at, sr.response_note,
              u_c.name AS customer_name, u_c.email AS customer_email,
              ep.business_name, s.name AS service_name, s.price AS service_price
       FROM service_requests sr
       JOIN users u_c ON u_c.id = sr.customer_id
       JOIN entrepreneur_profiles ep ON ep.id = sr.entrepreneur_id
       JOIN services s ON s.id = sr.service_id
       ${where}
       ORDER BY sr.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM service_requests sr
       JOIN users u_c ON u_c.id = sr.customer_id
       JOIN entrepreneur_profiles ep ON ep.id = sr.entrepreneur_id
       JOIN services s ON s.id = sr.service_id
       ${where}`, params.slice(0, -2)
    );
    return success(res, { requests: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    console.error('getAllServiceRequests error:', err);
    return error(res, 'Failed to fetch service requests', 500);
  }
};

// ── Reviews (admin monitor) ──────────────────────────────────

const getAllReviews = async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  try {
    const result = await pool.query(
      `SELECT r.*, u.name AS customer_name, ep.business_name,
              p.name AS product_name, s.name AS service_name
       FROM reviews r
       JOIN users u ON u.id = r.customer_id
       JOIN entrepreneur_profiles ep ON ep.id = r.entrepreneur_id
       LEFT JOIN products p ON p.id = r.product_id
       LEFT JOIN service_requests sr ON sr.id = r.service_request_id
       LEFT JOIN services s ON s.id = sr.service_id
       ORDER BY r.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const countResult = await pool.query('SELECT COUNT(*) FROM reviews');
    return success(res, { reviews: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    console.error('getAllReviews error:', err);
    return error(res, 'Failed to fetch reviews', 500);
  }
};

const deleteReview = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM reviews WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return error(res, 'Review not found', 404);
    return success(res, {}, 'Review deleted');
  } catch (err) {
    return error(res, 'Failed to delete review', 500);
  }
};

// ── Complaints ───────────────────────────────────────────────

const getComplaints = async (req, res) => {
  const { status } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const params = [];
  let statusFilter = '';
  if (status && status !== 'all') { params.push(status); statusFilter = `WHERE c.status = $1`; }
  params.push(limit, offset);
  try {
    const result = await pool.query(
      `SELECT c.*, u1.name AS complainant_name, u1.email AS complainant_email,
              u2.name AS against_name
       FROM complaints c
       JOIN users u1 ON u1.id = c.complainant_id
       JOIN users u2 ON u2.id = c.against_id
       ${statusFilter}
       ORDER BY c.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM complaints c ${statusFilter}`,
      params.slice(0, -2)
    );
    return success(res, { complaints: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    console.error('getComplaints error:', err);
    return error(res, 'Failed to fetch complaints', 500);
  }
};

const updateComplaint = async (req, res) => {
  const { status, admin_note } = req.body;
  try {
    const result = await pool.query(
      `UPDATE complaints SET status=$1, admin_note=COALESCE($2,admin_note), updated_at=now()
       WHERE id=$3 RETURNING *`,
      [status, admin_note || null, req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Complaint not found', 404);
    return success(res, result.rows[0], 'Complaint updated');
  } catch (err) {
    console.error('updateComplaint error:', err);
    return error(res, 'Failed to update complaint', 500);
  }
};

module.exports = {
  getAnalytics, getPublicStats,
  getUsers, toggleUserStatus,
  getEntrepreneurs, verifyEntrepreneur,
  getCategories, createCategory, updateCategory, deleteCategory,
  createSkill, updateSkill, deleteSkill,
  getAllOrders, getAllServiceRequests, getAllReviews, deleteReview,
  getComplaints, updateComplaint,
};
