export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

const categories = [
  { id: 'cat-tailor', name: 'Tailor', slug: 'tailor', description: 'Custom clothing and alterations' },
  { id: 'cat-potter', name: 'Potter', slug: 'potter', description: 'Handmade pottery and terracotta' },
  { id: 'cat-cobbler', name: 'Cobbler', slug: 'cobbler', description: 'Handcrafted footwear and leather goods' },
  { id: 'cat-artisan', name: 'Artisan', slug: 'artisan', description: 'Unique handmade crafts and decor' },
  { id: 'cat-vendor', name: 'Small Vendor', slug: 'small-vendor', description: 'Local foods and specialty goods' },
];

const entrepreneurs = [
  { id: 'artisan-meera', user_id: 'user-meera', name: 'Meera Sharma', business_name: 'Meera Handloom Studio', primary_category: 'Tailor', category_slug: 'tailor', city: 'Jaipur', state: 'Rajasthan', description: 'Thoughtful tailoring and hand-embroidered garments made with traditional techniques.', avg_rating: 4.9, total_reviews: 38, starting_price: 450, experience_years: 12, is_verified: true, skills: [{ id: 'skill-1', name: 'Embroidery' }, { id: 'skill-2', name: 'Custom tailoring' }] },
  { id: 'artisan-ravi', user_id: 'user-ravi', name: 'Ravi Kumar', business_name: 'Mittika Pottery', primary_category: 'Potter', category_slug: 'potter', city: 'Khurja', state: 'Uttar Pradesh', description: 'Wheel-thrown ceramics and terracotta made in a family workshop.', avg_rating: 4.8, total_reviews: 26, starting_price: 300, experience_years: 18, is_verified: true, skills: [{ id: 'skill-3', name: 'Pottery' }] },
  { id: 'artisan-farida', user_id: 'user-farida', name: 'Farida Begum', business_name: 'Sole & Stitch', primary_category: 'Cobbler', category_slug: 'cobbler', city: 'Agra', state: 'Uttar Pradesh', description: 'Handmade leather accessories and traditional footwear, crafted to last.', avg_rating: 4.7, total_reviews: 19, starting_price: 600, experience_years: 15, is_verified: true, skills: [{ id: 'skill-4', name: 'Leather craft' }] },
  { id: 'artisan-ananya', user_id: 'user-ananya', name: 'Ananya Rao', business_name: 'Little Loom Crafts', primary_category: 'Artisan', category_slug: 'artisan', city: 'Bengaluru', state: 'Karnataka', description: 'Small-batch home decor and thoughtful gifts made by hand.', avg_rating: 4.9, total_reviews: 31, starting_price: 250, experience_years: 7, is_verified: true, skills: [{ id: 'skill-5', name: 'Macrame' }] },
  { id: 'artisan-suresh', user_id: 'user-suresh', name: 'Suresh Reddy', business_name: 'Village Pantry', primary_category: 'Small Vendor', category_slug: 'small-vendor', city: 'Hyderabad', state: 'Telangana', description: 'Homemade pickles and pantry staples prepared in small batches.', avg_rating: 4.8, total_reviews: 42, starting_price: 180, experience_years: 10, is_verified: true, skills: [{ id: 'skill-6', name: 'Traditional foods' }] },
];

const products = [
  { id: 'product-kurta', entrepreneur_profile_id: 'artisan-meera', name: 'Handloom Cotton Kurta', category_id: 'cat-tailor', category_name: 'Tailor', business_name: 'Meera Handloom Studio', city: 'Jaipur', price: 1499, stock_quantity: 8, description: 'A breathable cotton kurta, carefully stitched and finished by hand.', primary_image: '/images/products/tailor/handloom-cotton-kurta.jpg', is_available: true },
  { id: 'product-diya', entrepreneur_profile_id: 'artisan-ravi', name: 'Terracotta Diya Set', category_id: 'cat-potter', category_name: 'Potter', business_name: 'Mittika Pottery', city: 'Khurja', price: 399, stock_quantity: 24, description: 'A set of hand-shaped terracotta diyas for your home.', primary_image: '/images/products/potter/terracotta-diya-set.jpg', is_available: true },
  { id: 'product-wallet', entrepreneur_profile_id: 'artisan-farida', name: 'Handcrafted Leather Wallet', category_id: 'cat-cobbler', category_name: 'Cobbler', business_name: 'Sole & Stitch', city: 'Agra', price: 1199, stock_quantity: 6, description: 'A durable leather wallet, cut and stitched by hand.', primary_image: '/images/products/cobbler/handcrafted-leather-wallet.jpg', is_available: true },
  { id: 'product-macrame', entrepreneur_profile_id: 'artisan-ananya', name: 'Macrame Wall Hanging', category_id: 'cat-artisan', category_name: 'Artisan', business_name: 'Little Loom Crafts', city: 'Bengaluru', price: 899, stock_quantity: 5, description: 'A hand-knotted cotton wall hanging in natural tones.', primary_image: '/images/products/artisan/macrame-wall-hanging.jpg', is_available: true },
  { id: 'product-pickle', entrepreneur_profile_id: 'artisan-suresh', name: 'Mango Avakaya Pickle', category_id: 'cat-vendor', category_name: 'Small Vendor', business_name: 'Village Pantry', city: 'Hyderabad', price: 280, stock_quantity: 18, description: 'A bold, traditional mango pickle prepared in small batches.', primary_image: '/images/products/small-vendor/mango-avakaya-pickle.jpg', is_available: true },
  { id: 'product-pitcher', entrepreneur_profile_id: 'artisan-ravi', name: 'Clay Water Pitcher', category_id: 'cat-potter', category_name: 'Potter', business_name: 'Mittika Pottery', city: 'Khurja', price: 650, stock_quantity: 4, description: 'A hand-thrown clay pitcher with a natural finish.', primary_image: '/images/products/potter/clay-water-pitcher-matka.jpg', is_available: true },
].map((product) => ({
  ...product,
  images: [{ id: `${product.id}-image`, image_url: product.primary_image, is_primary: true }],
}));

const services = [
  { id: 'service-tailoring', entrepreneur_profile_id: 'artisan-meera', name: 'Custom Blouse Stitching', description: 'Made-to-measure blouse with your choice of finish.', price: 850, estimated_time: 5, estimated_time_unit: 'days', is_available: true },
  { id: 'service-pottery', entrepreneur_profile_id: 'artisan-ravi', name: 'Personalised Pottery Workshop', description: 'A beginner-friendly pottery session in the studio.', price: 1200, estimated_time: 2, estimated_time_unit: 'hours', is_available: true },
];

const sampleOrders = [
  { id: 'order-101', customer_id: 'sample-customer-1', customer_name: 'Asha Verma', customer_email: 'asha@example.com', entrepreneur_profile_id: 'artisan-ravi', business_name: 'Mittika Pottery', total_amount: 798, status: 'completed', created_at: '2026-10-12', items: [{ product_id: 'product-diya', name: 'Terracotta Diya Set', quantity: 2, unit_price: 399 }] },
  { id: 'order-102', customer_id: 'sample-customer-2', customer_name: 'Arjun Rao', customer_email: 'arjun@example.com', entrepreneur_profile_id: 'artisan-meera', business_name: 'Meera Handloom Studio', total_amount: 1499, status: 'processing', created_at: '2026-11-02', items: [{ product_id: 'product-kurta', name: 'Handloom Cotton Kurta', quantity: 1, unit_price: 1499 }] },
];
const sampleRequests = [
  { id: 'request-201', service_name: 'Custom Blouse Stitching', business_name: 'Meera Handloom Studio', customer_name: 'Demo Customer', status: 'pending', entrepreneur_id: 'artisan-meera', created_at: '2026-11-16' },
  { id: 'request-202', service_name: 'Personalised Pottery Workshop', business_name: 'Mittika Pottery', customer_name: 'Demo Customer', status: 'accepted', entrepreneur_id: 'artisan-ravi', created_at: '2026-11-08' },
];

const entrepreneurProfileForEmail = (email = '') => {
  const normalizedEmail = email.toLowerCase();
  return entrepreneurs.find((item) =>
    normalizedEmail.includes(item.id.replace('artisan-', '')) ||
    normalizedEmail.includes(item.name.split(' ')[0].toLowerCase())
  ) || entrepreneurs[0];
};

const readStored = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

const bodyOf = (config) => {
  if (typeof config.data !== 'string') return config.data || {};
  try {
    return JSON.parse(config.data);
  } catch {
    return {};
  }
};

const response = (config, data) => ({
  data: { success: true, data },
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
  request: {},
});

const currentUser = () => {
  const user = readStored('user', null);
  if (user?.role === 'entrepreneur' && !user.entrepreneur_profile_id) {
    user.entrepreneur_profile_id = entrepreneurProfileForEmail(user.email).id;
    localStorage.setItem('user', JSON.stringify(user));
  }
  return user;
};
const makeUser = ({ name, email, phone = '', role = 'customer' }) => ({
  id: `demo-${email.toLowerCase()}`,
  name: name || email.split('@')[0],
  email,
  phone,
  role,
  ...(role === 'entrepreneur' && {
    entrepreneur_profile_id: entrepreneurProfileForEmail(email).id,
  }),
  is_active: true,
  is_verified: role === 'entrepreneur' ? false : undefined,
  created_at: new Date().toISOString(),
});
const dataForEntrepreneur = (id) => entrepreneurs.find((item) => item.id === id);
const dataForProduct = (id) => products.find((item) => item.id === id);
const cartItems = () => readStored('demoCart', []);
const saveCart = (items) => localStorage.setItem('demoCart', JSON.stringify(items));
const allOrders = () => readStored('demoOrders', sampleOrders);
const saveOrders = (orders) => localStorage.setItem('demoOrders', JSON.stringify(orders));

const matchingStatus = (records, params) => params.status ? records.filter((item) => item.status === params.status) : records;
const pageOf = (records, params) => {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Number(params.limit) || records.length || 20);
  return records.slice((page - 1) * limit, page * limit);
};

export async function demoAdapter(config) {
  const url = new URL(config.url, 'http://hunarhub.demo');
  const path = url.pathname.replace(/^\/api(?=\/|$)/, '').replace(/\/$/, '') || '/';
  const method = (config.method || 'get').toLowerCase();
  const body = bodyOf(config);
  const params = { ...Object.fromEntries(url.searchParams), ...(config.params || {}) };
  let data = [];

  if (path === '/auth/login' && method === 'post') {
    const accounts = readStored('demoAccounts', []);
    const email = String(body.email || '').trim().toLowerCase();
    const account = accounts.find((item) => item.email === email && item.password === body.password);
    const role = email === 'admin@hunarhub.com' ? 'admin' :
      /artisan|entrepreneur|vendor/.test(email) || entrepreneurs.some((item) => email.includes(item.name.split(' ')[0].toLowerCase())) ? 'entrepreneur' : 'customer';
    const user = account?.user || makeUser({ email, role });
    if (user.role === 'entrepreneur' && !user.entrepreneur_profile_id) user.entrepreneur_profile_id = entrepreneurProfileForEmail(email).id;
    if (!account) {
      accounts.push({ email, password: body.password, user });
    }
    if (user.role === 'entrepreneur') {
      const savedAccount = accounts.find((item) => item.email === email);
      if (savedAccount) savedAccount.user = user;
    }
    localStorage.setItem('demoAccounts', JSON.stringify(accounts));
    data = { user, token: 'demo-session-token' };
  } else if (path === '/auth/register' && method === 'post') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = makeUser({ ...body, email });
    const accounts = readStored('demoAccounts', []).filter((item) => item.email !== email);
    accounts.push({ email, password: body.password, user });
    localStorage.setItem('demoAccounts', JSON.stringify(accounts));
    data = { user, token: 'demo-session-token' };
  } else if (path === '/auth/me') {
    data = currentUser() || makeUser({ name: 'Demo Customer', email: 'demo@hunarhub.local' });
  } else if (path === '/categories' || path === '/admin/categories') {
    data = categories;
  } else if (/^\/categories\/[^/]+\/skills$/.test(path)) {
    const catId = path.split('/')[2];
    data = catId === 'cat-tailor' ? [{ id: 'skill-1', name: 'Embroidery' }, { id: 'skill-2', name: 'Custom tailoring' }] :
      catId === 'cat-potter' ? [{ id: 'skill-3', name: 'Pottery' }] :
      catId === 'cat-cobbler' ? [{ id: 'skill-4', name: 'Leather craft' }] :
      catId === 'cat-artisan' ? [{ id: 'skill-5', name: 'Macrame' }] :
      catId === 'cat-vendor' ? [{ id: 'skill-6', name: 'Traditional foods' }] : [];
  } else if (path === '/stats/platform') {
    data = { entrepreneurs: { verified: 5 }, products: { total_products: products.length }, orders: { completed_orders: 24 }, reviews: { platform_avg_rating: 4.8 } };
  } else if (path === '/products' || path === '/products/my') {
    data = path.endsWith('/my') ? products.slice(0, 2) : products;
    if (params.entrepreneur_id) data = data.filter((item) => item.entrepreneur_profile_id === params.entrepreneur_id);
    if (params.category_id) data = data.filter((item) => item.category_id === params.category_id);
    if (params.search) data = data.filter((item) => `${item.name} ${item.business_name}`.toLowerCase().includes(String(params.search).toLowerCase()));
    if (params.min_price) data = data.filter((item) => item.price >= Number(params.min_price));
    if (params.max_price) data = data.filter((item) => item.price <= Number(params.max_price));
  } else if (/^\/products\/[^/]+$/.test(path)) {
    data = dataForProduct(path.split('/')[2]) || {};
  } else if (path === '/entrepreneurs') {
    data = entrepreneurs;
    if (params.category) data = data.filter((item) => item.category_slug === params.category || item.primary_category === params.category);
    if (params.search) data = data.filter((item) => `${item.name} ${item.business_name}`.toLowerCase().includes(String(params.search).toLowerCase()));
    if (params.city) data = data.filter((item) => item.city.toLowerCase().includes(String(params.city).toLowerCase()));
  } else if (path === '/entrepreneurs/me/profile') {
    data = { ...entrepreneurs[0], ...(currentUser() || {}) };
  } else if (/^\/entrepreneurs\/[^/]+$/.test(path)) {
    data = dataForEntrepreneur(path.split('/')[2]) || entrepreneurs[0];
  } else if (path === '/services' || path === '/services/my') {
    data = path.endsWith('/my') ? services.slice(0, 1) : services;
    if (params.entrepreneur_id) data = data.filter((item) => item.entrepreneur_profile_id === params.entrepreneur_id);
  } else if (/^\/services\/[^/]+$/.test(path)) {
    data = services.find((item) => item.id === path.split('/')[2]) || services[0];
  } else if (path.startsWith('/reviews/entrepreneur/')) {
    data = { reviews: [{ id: 'review-1', customer_name: 'Asha', rating: 5, comment: 'Beautiful work and lovely attention to detail.', created_at: '2026-10-04', product_id: 'product-kurta', product_name: 'Handloom Cotton Kurta' }], stats: { avg_rating: 4.9, total: 38 } };
  } else if (path === '/reviews/my') {
    data = [];
  } else if (path === '/cart' && method === 'get') {
    const items = cartItems().map((item) => {
      const product = dataForProduct(item.product_id);
      return {
        ...item,
        product,
        name: product?.name,
        seller: product?.business_name,
        price: product?.price || 0,
        image: product?.primary_image,
      };
    });
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    data = { items, total, total_amount: total };
  } else if (path === '/cart/items' && method === 'post') {
    const items = cartItems();
    const existing = items.find((item) => item.product_id === body.product_id);
    if (existing) existing.quantity += Number(body.quantity || 1);
    else items.push({ id: `cart-${body.product_id}`, product_id: body.product_id, quantity: Number(body.quantity || 1) });
    saveCart(items);
    data = { items };
  } else if (path.startsWith('/cart/items/') && method === 'delete') {
    saveCart(cartItems().filter((item) => item.id !== path.split('/').pop()));
  } else if (path.startsWith('/cart/items/') && method === 'put') {
    saveCart(cartItems().map((item) => item.id === path.split('/').pop() ? { ...item, quantity: Number(body.quantity) } : item));
  } else if (path === '/cart' && method === 'delete') {
    saveCart([]);
  } else if (path === '/orders/checkout' && method === 'post') {
    const user = currentUser() || {};
    const groupedItems = cartItems().reduce((groups, item) => {
      const product = dataForProduct(item.product_id);
      if (!product) return groups;
      const sellerId = product.entrepreneur_profile_id;
      groups[sellerId] ||= [];
      groups[sellerId].push({
        product_id: product.id,
        name: product.name,
        quantity: Number(item.quantity) || 1,
        unit_price: product.price,
      });
      return groups;
    }, {});
    const createdOrders = Object.entries(groupedItems).map(([entrepreneurId, items]) => {
      const entrepreneur = dataForEntrepreneur(entrepreneurId);
      return {
        id: `demo-order-${Date.now()}-${entrepreneurId}`,
        customer_id: user.id,
        customer_name: user.name || 'Demo Customer',
        customer_email: user.email || '',
        customer_phone: user.phone || '',
        entrepreneur_id: entrepreneurId,
        entrepreneur_user_id: entrepreneur?.user_id,
        business_name: entrepreneur?.business_name || 'Local Entrepreneur',
        total_amount: items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
        status: 'placed',
        created_at: new Date().toISOString(),
        items,
      };
    });
    saveOrders([...allOrders(), ...createdOrders]);
    saveCart([]);
    data = { orders: createdOrders };
  } else if (path === '/orders/customer') {
    let orders = allOrders().filter((order) => order.customer_id === currentUser()?.id);
    data = matchingStatus(orders, params);
  } else if (path === '/orders/entrepreneur') {
    let orders = allOrders().filter((order) => order.entrepreneur_id === currentUser()?.entrepreneur_profile_id);
    data = matchingStatus(orders, params);
  } else if (path === '/admin/orders') {
    let orders = matchingStatus(allOrders(), params);
    if (params.search) {
      const search = String(params.search).toLowerCase();
      orders = orders.filter((order) => `${order.customer_name} ${order.customer_email} ${order.business_name}`.toLowerCase().includes(search));
    }
    data = { orders: pageOf(orders, params), total: orders.length };
  } else if (/^\/orders\/[^/]+\/status$/.test(path) && method === 'patch') {
    const orderId = path.split('/')[2];
    const orders = allOrders().map((order) => order.id === orderId ? { ...order, status: body.status } : order);
    saveOrders(orders);
    data = orders.find((order) => order.id === orderId) || {};
  } else if (/^\/orders\/[^/]+\/cancel$/.test(path) && method === 'patch') {
    const orderId = path.split('/')[2];
    const orders = allOrders().map((order) => order.id === orderId ? { ...order, status: 'cancelled' } : order);
    saveOrders(orders);
    data = orders.find((order) => order.id === orderId) || {};
  } else if (path === '/orders/entrepreneur/earnings') {
    const orders = allOrders().filter((order) => order.entrepreneur_id === currentUser()?.entrepreneur_profile_id);
    data = {
      product_revenue: 12450 + orders.reduce((sum, order) => sum + (order.status === 'completed' ? order.total_amount : 0), 0),
      total_orders: 18 + orders.length,
      pending_orders: 2 + orders.filter((order) => order.status === 'placed').length,
      completed_orders: 14 + orders.filter((order) => order.status === 'completed').length,
      active_services: 2,
      completed_services: 9,
    };
  } else if (path === '/service-requests/customer') {
    data = sampleRequests;
  } else if (path === '/service-requests/entrepreneur') {
    data = sampleRequests.filter((request) => request.entrepreneur_id === currentUser()?.entrepreneur_profile_id);
  } else if (path === '/admin/service-requests') {
    data = { requests: pageOf(matchingStatus(sampleRequests, params), params), total: matchingStatus(sampleRequests, params).length };
  } else if (path.startsWith('/service-requests/')) {
    data = sampleRequests[0];
  } else if (path === '/admin/analytics') {
    data = { users: { total_users: 128, total_customers: 92, total_entrepreneurs: 36 }, entrepreneurs: { verified: 28, pending_verification: 8 }, orders: { total_orders: 74, total_revenue: 84200, pending_orders: 6 }, service_requests: { total_requests: 53, conversion_rate: 62 }, reviews: { platform_avg_rating: 4.8, total_reviews: 96 }, complaints: { open_complaints: 2, total_complaints: 9 }, products: { active_products: 32, total_products: 38 }, avg_entrepreneur_earnings: 5800 };
  } else if (path === '/admin/users') {
    const registeredUsers = readStored('demoAccounts', []).map((account) => account.user);
    const users = [
      ...entrepreneurs.map((item) => ({ id: item.user_id, name: item.name, email: `${item.name.split(' ')[0].toLowerCase()}@demo.hunarhub`, phone: '', role: 'entrepreneur', is_active: true, created_at: '2026-01-15' })),
      { id: 'sample-customer-1', name: 'Asha Verma', email: 'asha@example.com', role: 'customer', is_active: true, created_at: '2026-02-01' },
      { id: 'sample-admin', name: 'Demo Admin', email: 'admin@hunarhub.com', role: 'admin', is_active: true, created_at: '2026-01-01' },
      ...registeredUsers,
      ...(currentUser() ? [currentUser()] : []),
    ].filter((user, index, list) => list.findIndex((other) => other.email.toLowerCase() === user.email.toLowerCase()) === index);
    let filteredUsers = users;
    if (params.role) filteredUsers = filteredUsers.filter((user) => user.role === params.role);
    if (params.search) {
      const search = String(params.search).toLowerCase();
      filteredUsers = filteredUsers.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(search));
    }
    data = { users: pageOf(filteredUsers, params), total: filteredUsers.length };
  } else if (path === '/admin/entrepreneurs') {
    const list = entrepreneurs.map((item) => ({
      ...item,
      email: `${item.name.split(' ')[0].toLowerCase()}@demo.hunarhub`,
      phone: '',
      verification_status: item.is_verified ? 'approved' : 'pending',
      created_at: '2026-01-15',
    }));
    list.push({
      id: 'artisan-pending',
      name: 'Kavita Das',
      business_name: 'Kavita Craft Corner',
      email: 'kavita@demo.hunarhub',
      city: 'Kolkata',
      description: 'A new local craft studio awaiting review.',
      verification_status: 'pending',
      created_at: '2026-11-10',
    });
    let filteredEntrepreneurs = list;
    if (params.verification_status) filteredEntrepreneurs = filteredEntrepreneurs.filter((item) => item.verification_status === params.verification_status);
    if (params.search) {
      const search = String(params.search).toLowerCase();
      filteredEntrepreneurs = filteredEntrepreneurs.filter((item) => `${item.name} ${item.business_name} ${item.email}`.toLowerCase().includes(search));
    }
    data = { entrepreneurs: pageOf(filteredEntrepreneurs, params), total: filteredEntrepreneurs.length };
  } else if (path === '/admin/reviews') {
    data = { reviews: [], total: 0 };
  } else if (path === '/complaints/my') {
    data = [];
  } else if (path === '/admin/complaints') {
    data = { complaints: [], total: 0 };
  } else if (path === '/entrepreneurs/me/skills' || path === '/admin/skills') {
    data = [];
  } else if (path === '/entrepreneurs/me/skills' || path === '/admin/skills') {
    data = [];
  } else if (path === '/users/me' && method === 'put') {
    data = { ...currentUser(), ...body };
  } else if (method === 'get') {
    data = [];
  } else {
    data = { id: `demo-${Date.now()}`, ...body };
  }

  return response(config, data);
}
