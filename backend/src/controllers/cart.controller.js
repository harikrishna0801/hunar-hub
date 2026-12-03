const pool = require('../config/db');
const { success, error } = require('../utils/response');

// Helper: get or create cart for customer
const getOrCreateCart = async (customerId) => {
  let result = await pool.query('SELECT id FROM carts WHERE customer_id = $1', [customerId]);
  if (result.rows.length === 0) {
    result = await pool.query(
      'INSERT INTO carts (customer_id) VALUES ($1) RETURNING id',
      [customerId]
    );
  }
  return result.rows[0].id;
};

// GET /api/cart  — get cart with items
const getCart = async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);

    const items = await pool.query(
      `SELECT ci.id, ci.quantity, ci.product_id,
              p.name, p.price, p.stock_quantity, p.is_available,
              ep.business_name AS seller,
              ep.id AS entrepreneur_id,
              pi.image_url AS image
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN entrepreneur_profiles ep ON ep.id = p.entrepreneur_id
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = true
       WHERE ci.cart_id = $1`,
      [cartId]
    );

    const total = items.rows.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return success(res, { cart_id: cartId, items: items.rows, total: parseFloat(total.toFixed(2)) });
  } catch (err) {
    console.error('getCart error:', err);
    return error(res, 'Failed to fetch cart', 500);
  }
};

// POST /api/cart/items  — add item or increment quantity
const addToCart = async (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  try {
    // Check product exists and is available
    const product = await pool.query(
      'SELECT id, stock_quantity, is_available FROM products WHERE id = $1',
      [product_id]
    );
    if (product.rows.length === 0) return error(res, 'Product not found', 404);
    if (!product.rows[0].is_available) return error(res, 'Product is not available', 400);
    if (product.rows[0].stock_quantity < quantity) {
      return error(res, 'Insufficient stock', 400);
    }

    const cartId = await getOrCreateCart(req.user.id);

    // Upsert: if item exists, add quantity; else insert
    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [cartId, product_id, quantity]
    );

    return success(res, {}, 'Item added to cart', 201);
  } catch (err) {
    console.error('addToCart error:', err);
    return error(res, 'Failed to add item', 500);
  }
};

// PUT /api/cart/items/:itemId  — update quantity
const updateCartItem = async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return error(res, 'Quantity must be at least 1', 400);

  try {
    const cartId = await getOrCreateCart(req.user.id);

    const result = await pool.query(
      `UPDATE cart_items SET quantity = $1
       WHERE id = $2 AND cart_id = $3
       RETURNING *`,
      [quantity, req.params.itemId, cartId]
    );
    if (result.rows.length === 0) return error(res, 'Cart item not found', 404);
    return success(res, result.rows[0], 'Cart item updated');
  } catch (err) {
    console.error('updateCartItem error:', err);
    return error(res, 'Failed to update item', 500);
  }
};

// DELETE /api/cart/items/:itemId  — remove item
const removeCartItem = async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);

    const result = await pool.query(
      'DELETE FROM cart_items WHERE id = $1 AND cart_id = $2 RETURNING id',
      [req.params.itemId, cartId]
    );
    if (result.rows.length === 0) return error(res, 'Cart item not found', 404);
    return success(res, {}, 'Item removed');
  } catch (err) {
    console.error('removeCartItem error:', err);
    return error(res, 'Failed to remove item', 500);
  }
};

// DELETE /api/cart  — clear entire cart
const clearCart = async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.user.id);
    await pool.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    return success(res, {}, 'Cart cleared');
  } catch (err) {
    console.error('clearCart error:', err);
    return error(res, 'Failed to clear cart', 500);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
