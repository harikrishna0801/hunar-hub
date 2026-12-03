const pool = require('../config/db');
const { success, error } = require('../utils/response');

// POST /api/orders/checkout  — create orders from cart
const checkout = async (req, res) => {
  const { notes } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Get cart items
    const cartResult = await client.query(
      `SELECT ci.product_id, ci.quantity,
              p.price, p.stock_quantity, p.is_available, p.name,
              ep.id AS entrepreneur_id
       FROM carts c
       JOIN cart_items ci ON ci.cart_id = c.id
       JOIN products p ON p.id = ci.product_id
       JOIN entrepreneur_profiles ep ON ep.id = p.entrepreneur_id
       WHERE c.customer_id = $1`,
      [req.user.id]
    );

    if (cartResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return error(res, 'Cart is empty', 400);
    }

    // Validate all items
    for (const item of cartResult.rows) {
      if (!item.is_available) {
        await client.query('ROLLBACK');
        return error(res, `${item.name} is no longer available`, 400);
      }
      if (item.stock_quantity < item.quantity) {
        await client.query('ROLLBACK');
        return error(res, `Insufficient stock for ${item.name}`, 400);
      }
    }

    // Group cart items by entrepreneur
    const byEntrepreneur = {};
    for (const item of cartResult.rows) {
      if (!byEntrepreneur[item.entrepreneur_id]) {
        byEntrepreneur[item.entrepreneur_id] = [];
      }
      byEntrepreneur[item.entrepreneur_id].push(item);
    }

    const createdOrders = [];

    // Create one order per entrepreneur
    for (const [entrepreneurId, items] of Object.entries(byEntrepreneur)) {
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

      const orderResult = await client.query(
        `INSERT INTO orders (customer_id, entrepreneur_id, total_amount, notes)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [req.user.id, entrepreneurId, total.toFixed(2), notes || null]
      );

      const order = orderResult.rows[0];

      // Insert order items and decrement stock atomically — the WHERE guard
      // prevents a concurrent checkout from driving stock negative.
      for (const item of items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
           VALUES ($1, $2, $3, $4)`,
          [order.id, item.product_id, item.quantity, item.price]
        );

        const stockUpdate = await client.query(
          `UPDATE products
           SET stock_quantity = stock_quantity - $1,
               is_available = CASE WHEN stock_quantity - $1 = 0 THEN false ELSE is_available END,
               updated_at = now()
           WHERE id = $2 AND stock_quantity >= $1
           RETURNING id`,
          [item.quantity, item.product_id]
        );

        if (stockUpdate.rows.length === 0) {
          await client.query('ROLLBACK');
          return error(res, `Insufficient stock for ${item.name}`, 409);
        }
      }

      createdOrders.push(order);
    }

    // Clear the cart
    await client.query(
      'DELETE FROM cart_items WHERE cart_id = (SELECT id FROM carts WHERE customer_id = $1)',
      [req.user.id]
    );

    await client.query('COMMIT');
    return success(res, { orders: createdOrders }, 'Order placed successfully', 201);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('checkout error:', err);
    return error(res, 'Checkout failed', 500);
  } finally {
    client.release();
  }
};

// GET /api/orders/customer  — customer's orders
const getCustomerOrders = async (req, res) => {
  const { status } = req.query;
  const params = [req.user.id];
  let statusFilter = '';
  if (status) {
    params.push(status);
    statusFilter = `AND o.status = $${params.length}`;
  }

  try {
    const result = await pool.query(
      `SELECT o.*, ep.business_name, ep.id AS entrepreneur_id,
              json_agg(json_build_object(
                'product_id', oi.product_id,
                'name', p.name,
                'quantity', oi.quantity,
                'unit_price', oi.unit_price
              )) AS items
       FROM orders o
       JOIN entrepreneur_profiles ep ON ep.id = o.entrepreneur_id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE o.customer_id = $1 ${statusFilter}
       GROUP BY o.id, ep.business_name, ep.id
       ORDER BY o.created_at DESC`,
      params
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getCustomerOrders error:', err);
    return error(res, 'Failed to fetch orders', 500);
  }
};

// GET /api/orders/entrepreneur  — entrepreneur's orders
const getEntrepreneurOrders = async (req, res) => {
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
      statusFilter = `AND o.status = $${params.length}`;
    }

    const result = await pool.query(
      `SELECT o.*, u.name AS customer_name, u.phone AS customer_phone,
              json_agg(json_build_object(
                'product_id', oi.product_id,
                'name', p.name,
                'quantity', oi.quantity,
                'unit_price', oi.unit_price
              )) AS items
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE o.entrepreneur_id = $1 ${statusFilter}
       GROUP BY o.id, u.name, u.phone
       ORDER BY o.created_at DESC`,
      params
    );
    return success(res, result.rows);
  } catch (err) {
    console.error('getEntrepreneurOrders error:', err);
    return error(res, 'Failed to fetch orders', 500);
  }
};

// PATCH /api/orders/:id/status  — entrepreneur updates order status
const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const validTransitions = {
    placed: ['confirmed', 'cancelled'],
    confirmed: ['processing'],
    processing: ['completed'],
  };

  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    const current = await pool.query(
      'SELECT status FROM orders WHERE id = $1 AND entrepreneur_id = $2',
      [req.params.id, ep.rows[0].id]
    );
    if (current.rows.length === 0) return error(res, 'Order not found', 404);

    const currentStatus = current.rows[0].status;
    if (!validTransitions[currentStatus]?.includes(status)) {
      return error(res, `Cannot transition from ${currentStatus} to ${status}`, 400);
    }

    const result = await pool.query(
      'UPDATE orders SET status = $1, updated_at = now() WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    return success(res, result.rows[0], `Order ${status}`);
  } catch (err) {
    console.error('updateOrderStatus error:', err);
    return error(res, 'Failed to update order', 500);
  }
};

// PATCH /api/orders/:id/cancel  — customer cancels placed order
const cancelOrder = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE orders SET status = 'cancelled', updated_at = now()
       WHERE id = $1 AND customer_id = $2 AND status = 'placed'
       RETURNING *`,
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return error(res, 'Cannot cancel this order', 400);
    return success(res, result.rows[0], 'Order cancelled');
  } catch (err) {
    console.error('cancelOrder error:', err);
    return error(res, 'Failed to cancel order', 500);
  }
};

// GET /api/orders/entrepreneur/earnings  — earnings summary
const getEarnings = async (req, res) => {
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);
    const epId = ep.rows[0].id;

    const [orders, services] = await Promise.all([
      pool.query(
        `SELECT
           COUNT(*) FILTER (WHERE status != 'cancelled') AS total_orders,
           COUNT(*) FILTER (WHERE status = 'completed')  AS completed_orders,
           COUNT(*) FILTER (WHERE status IN ('placed','confirmed','processing')) AS pending_orders,
           COALESCE(SUM(total_amount) FILTER (WHERE status = 'completed'), 0) AS product_revenue
         FROM orders WHERE entrepreneur_id = $1`,
        [epId]
      ),
      pool.query(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'completed') AS completed_services,
           COUNT(*) FILTER (WHERE status IN ('pending','accepted','in_progress')) AS active_services
         FROM service_requests WHERE entrepreneur_id = $1`,
        [epId]
      ),
    ]);

    return success(res, {
      ...orders.rows[0],
      ...services.rows[0],
    });
  } catch (err) {
    console.error('getEarnings error:', err);
    return error(res, 'Failed to fetch earnings', 500);
  }
};

module.exports = { checkout, getCustomerOrders, getEntrepreneurOrders, updateOrderStatus, cancelOrder, getEarnings };
