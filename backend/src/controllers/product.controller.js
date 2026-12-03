const pool = require('../config/db');
const { success, error } = require('../utils/response');

// GET /api/products  (public — browsing marketplace)
const getProducts = async (req, res) => {
  const { entrepreneur_id, category_id, search, min_price, max_price, page = 1, limit = 12 } = req.query;
  const offset = (page - 1) * limit;
  const params = [];
  const conditions = ['p.is_available = true'];

  if (entrepreneur_id) {
    params.push(entrepreneur_id);
    conditions.push(`p.entrepreneur_id = $${params.length}`);
  }
  if (category_id) {
    params.push(category_id);
    conditions.push(`p.category_id = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`p.name ILIKE $${params.length}`);
  }
  if (min_price) {
    params.push(min_price);
    conditions.push(`p.price >= $${params.length}`);
  }
  if (max_price) {
    params.push(max_price);
    conditions.push(`p.price <= $${params.length}`);
  }

  const where = `WHERE ${conditions.join(' AND ')}`;
  params.push(limit, offset);

  try {
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name, ep.business_name,
              pi.image_url AS primary_image
       FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN entrepreneur_profiles ep ON ep.id = p.entrepreneur_id
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = true
       ${where}
       ORDER BY p.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getProducts error:', err);
    return error(res, 'Failed to fetch products', 500);
  }
};

// GET /api/products/:id  (public)
const getProductById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name, ep.business_name, ep.city, ep.id AS entrepreneur_profile_id
       FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN entrepreneur_profiles ep ON ep.id = p.entrepreneur_id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return error(res, 'Product not found', 404);

    const product = result.rows[0];

    // Fetch images
    const images = await pool.query(
      'SELECT id, image_url, is_primary FROM product_images WHERE product_id = $1',
      [req.params.id]
    );
    product.images = images.rows;

    return success(res, product);
  } catch (err) {
    console.error('getProductById error:', err);
    return error(res, 'Failed to fetch product', 500);
  }
};

// GET /api/products/my  (entrepreneur only)
const getMyProducts = async (req, res) => {
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      `SELECT p.*, c.name AS category_name,
              pi.image_url AS primary_image
       FROM products p
       JOIN categories c ON c.id = p.category_id
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = true
       WHERE p.entrepreneur_id = $1
       ORDER BY p.created_at DESC`,
      [ep.rows[0].id]
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getMyProducts error:', err);
    return error(res, 'Failed to fetch products', 500);
  }
};

// POST /api/products  (entrepreneur only)
const createProduct = async (req, res) => {
  const { category_id, name, description, price, stock_quantity } = req.body;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      `INSERT INTO products (entrepreneur_id, category_id, name, description, price, stock_quantity)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [ep.rows[0].id, category_id, name, description, price, stock_quantity || 0]
    );
    return success(res, result.rows[0], 'Product created', 201);
  } catch (err) {
    console.error('createProduct error:', err);
    return error(res, 'Failed to create product', 500);
  }
};

// PUT /api/products/:id  (entrepreneur only)
const updateProduct = async (req, res) => {
  const { name, description, price, stock_quantity, is_available } = req.body;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      `UPDATE products
       SET name           = COALESCE($1, name),
           description    = COALESCE($2, description),
           price          = COALESCE($3, price),
           stock_quantity = COALESCE($4, stock_quantity),
           is_available   = COALESCE($5, is_available),
           updated_at     = now()
       WHERE id = $6 AND entrepreneur_id = $7
       RETURNING *`,
      [name, description, price, stock_quantity, is_available, req.params.id, ep.rows[0].id]
    );
    if (result.rows.length === 0) return error(res, 'Product not found', 404);
    return success(res, result.rows[0], 'Product updated');
  } catch (err) {
    console.error('updateProduct error:', err);
    return error(res, 'Failed to update product', 500);
  }
};

// DELETE /api/products/:id  (entrepreneur only)
const deleteProduct = async (req, res) => {
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 AND entrepreneur_id = $2 RETURNING id',
      [req.params.id, ep.rows[0].id]
    );
    if (result.rows.length === 0) return error(res, 'Product not found', 404);
    return success(res, {}, 'Product deleted');
  } catch (err) {
    console.error('deleteProduct error:', err);
    return error(res, 'Failed to delete product', 500);
  }
};

module.exports = { getProducts, getProductById, getMyProducts, createProduct, updateProduct, deleteProduct };
