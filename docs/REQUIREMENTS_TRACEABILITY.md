# HunarHub — Requirements Traceability Matrix

All requirements from the official HunarHub project specification.

| # | Requirement | Status | Implementation | API | Database | UI | 
|---|-------------|--------|---------------|-----|----------|----|
| **CONTEXT & PROBLEM** ||||||||
| 1 | Digital marketplace for micro-entrepreneurs | ✅ | Core platform | All APIs | All tables | All pages |
| 2 | Cobbler, Potter, Tailor, Artisan, Small Vendor categories | ✅ | Seeded in DB | `/api/categories` | `categories` | Home, Categories, Entrepreneurs |
| 3 | Entrepreneurs can showcase skills, products, services | ✅ | Profile + listings | `/api/entrepreneurs/:id` | `entrepreneur_profiles`, `services`, `products` | EntrepreneurProfile |
| 4 | Customers discover, request, purchase | ✅ | Full workflows | Cart, Orders, Requests APIs | `carts`, `orders`, `service_requests` | Explore, Cart, Orders, Requests |
| **CUSTOMER FEATURES** ||||||||
| 5 | Customer registration | ✅ | `POST /api/auth/register` | Auth routes | `users` | Register.jsx |
| 6 | Customer login | ✅ | `POST /api/auth/login` | Auth routes | `users` | Login.jsx |
| 7 | JWT authentication | ✅ | JWT + localStorage | `auth.middleware.js` | — | AuthContext.jsx |
| 8 | Browse entrepreneurs by category | ✅ | Category filter + URL params | `GET /api/entrepreneurs?category=` | `entrepreneur_profiles` + JOINs | Entrepreneurs.jsx |
| 9 | Search entrepreneurs | ✅ | search param in SQL | `GET /api/entrepreneurs?search=` | ILIKE queries | Entrepreneurs.jsx |
| 10 | Filter by skill | ✅ | skill param → SQL subquery | `GET /api/entrepreneurs?skill=` | `entrepreneur_skills` JOIN | Entrepreneurs.jsx |
| 11 | Filter by location/city | ✅ | city param in SQL | `GET /api/entrepreneurs?city=` | ILIKE on city | Entrepreneurs.jsx |
| 12 | Filter by price (products) | ✅ | min_price, max_price params | `GET /api/products?min_price=&max_price=` | WHERE price BETWEEN | Explore.jsx |
| 13 | View entrepreneur profile | ✅ | Full profile page | `GET /api/entrepreneurs/:id` | All profile tables | EntrepreneurProfile.jsx |
| 14 | Profile: skills, services, products, ratings | ✅ | Tabs on profile page | Multi-endpoint fetch | JOINs | EntrepreneurProfile.jsx |
| 15 | Request a service | ✅ | Full form + validation | `POST /api/service-requests` | `service_requests` | RequestService.jsx |
| 16 | Track service request status | ✅ | Filter tabs, status badge | `GET /api/service-requests/customer` | status ENUM | ServiceRequests.jsx |
| 17 | Add product to cart | ✅ | Cart with qty controls | `POST /api/cart/items` | `cart_items` | Cart.jsx, ProductDetail.jsx |
| 18 | Change cart quantity | ✅ | ± buttons | `PUT /api/cart/items/:id` | `cart_items` | Cart.jsx |
| 19 | Remove cart item | ✅ | Delete button | `DELETE /api/cart/items/:id` | `cart_items` | Cart.jsx |
| 20 | Checkout / place order | ✅ | Transactional checkout | `POST /api/orders/checkout` | `orders`, `order_items`, stock decrement | Cart.jsx |
| 21 | View order history | ✅ | Filter tabs, expandable | `GET /api/orders/customer` | `orders` JOIN `order_items` | Orders.jsx |
| 22 | Cancel placed orders | ✅ | Cancel button (placed only) | `PATCH /api/orders/:id/cancel` | status update | Orders.jsx |
| 23 | Leave reviews | ✅ | Star picker + comment | `POST /api/reviews` | `reviews` | LeaveReview.jsx |
| 24 | View own reviews | ✅ | Full list | `GET /api/reviews/my` | `reviews` | MyReviews.jsx |
| 25 | File a complaint | ✅ | Form with order/request selector | `POST /api/complaints` | `complaints` | FileComplaint.jsx |
| 26 | View my complaints | ✅ | List with admin_note | `GET /api/complaints/my` | `complaints` | MyComplaints.jsx |
| 27 | Account settings (name, phone, password) | ✅ | Full settings form | `PUT /api/users/me`, `PUT /api/users/me/password` | `users` | Settings.jsx |
| **ENTREPRENEUR FEATURES** ||||||||
| 28 | Entrepreneur registration | ✅ | Register with role='entrepreneur' | `POST /api/auth/register` | `users` + `entrepreneur_profiles` | Register.jsx |
| 29 | Create/edit profile | ✅ | Full profile form | `PUT /api/entrepreneurs/me/profile` | `entrepreneur_profiles` | EntrepreneurProfile.jsx (dashboard) |
| 30 | Manage skills | ✅ | Add/remove per category | `POST/DELETE /api/entrepreneurs/me/skills` | `entrepreneur_skills` | EntrepreneurProfile.jsx (dashboard) |
| 31 | Add/edit/delete services | ✅ | CRUD modal | `POST/PUT/DELETE /api/services` | `services` | MyServices.jsx |
| 32 | Toggle service availability | ✅ | Toggle button | `PUT /api/services/:id` is_available | `services` | MyServices.jsx |
| 33 | Add/edit/delete products | ✅ | CRUD modal | `POST/PUT/DELETE /api/products` | `products` | MyProducts.jsx |
| 34 | Upload product images | ✅ | Multer, multi-image manager | `POST /api/products/:id/images` | `product_images` | MyProducts.jsx (ImageManager) |
| 35 | Set primary image | ✅ | "Set Primary" button | `PATCH /api/products/:id/images/:imgId/primary` | `product_images` | MyProducts.jsx |
| 36 | Toggle product availability | ✅ | Toggle button | `PUT /api/products/:id` | `products` | MyProducts.jsx |
| 37 | View incoming service requests | ✅ | Filter tabs + expand | `GET /api/service-requests/entrepreneur` | `service_requests` | EntrepreneurRequests.jsx |
| 38 | Accept service request | ✅ | Status transition + response modal | `PATCH /api/service-requests/:id/status` | status ENUM validation | EntrepreneurRequests.jsx |
| 39 | Reject service request | ✅ | Requires reason note | Same endpoint | status ENUM | EntrepreneurRequests.jsx |
| 40 | Mark in progress / completed | ✅ | Status flow buttons | Same endpoint | Valid transitions enforced | EntrepreneurRequests.jsx |
| 41 | Manage orders | ✅ | Confirm/Process/Complete | `PATCH /api/orders/:id/status` | status transitions | EntrepreneurOrders.jsx |
| 42 | View earnings | ✅ | Stats dashboard | `GET /api/orders/entrepreneur/earnings` | Aggregation queries | EntrepreneurDashboard.jsx |
| 43 | Entrepreneur settings | ✅ | Shared settings page | Same as customer | `users` | Settings.jsx |
| **ADMIN FEATURES** ||||||||
| 44 | Admin login | ✅ | Same login page, role=admin | `POST /api/auth/login` | `users` | Login.jsx |
| 45 | Platform analytics dashboard | ✅ | 8 real KPI cards | `GET /api/admin/analytics` | 7 parallel queries | AdminDashboard.jsx |
| 46 | Service request conversion rate | ✅ | completed ÷ non-cancelled × 100 | analytics endpoint | SQL CASE | AdminDashboard.jsx |
| 47 | Average entrepreneur earnings | ✅ | AVG(per-entrepreneur revenue) | analytics endpoint | SQL subquery | AdminDashboard.jsx |
| 48 | Customer satisfaction rating | ✅ | AVG(reviews.rating) | analytics endpoint | `reviews` | AdminDashboard.jsx |
| 49 | View all users | ✅ | Table, search, role filter | `GET /api/admin/users` | `users` | AdminUsers.jsx |
| 50 | Activate/deactivate users | ✅ | Toggle button, admin-protected | `PATCH /api/admin/users/:id/toggle` | `users.is_active` | AdminUsers.jsx |
| 51 | View all entrepreneurs | ✅ | Search, verification filter | `GET /api/admin/entrepreneurs` | `entrepreneur_profiles` | AdminEntrepreneurs.jsx |
| 52 | Approve entrepreneurs | ✅ | Approve button | `PATCH /api/admin/entrepreneurs/:id/verify` | verification_status | AdminEntrepreneurs.jsx |
| 53 | Reject entrepreneurs | ✅ | Reject button | Same endpoint | verification_status | AdminEntrepreneurs.jsx |
| 54 | Create categories | ✅ | Modal form, auto-slug | `POST /api/admin/categories` | `categories` | AdminCategories.jsx |
| 55 | Edit categories | ✅ | Edit modal | `PUT /api/admin/categories/:id` | `categories` | AdminCategories.jsx |
| 56 | Delete categories (safe) | ✅ | Blocks if in use | `DELETE /api/admin/categories/:id` | Constraint check | AdminCategories.jsx |
| 57 | Create skills | ✅ | Inline form per category | `POST /api/admin/skills` | `skills` | AdminCategories.jsx |
| 58 | Edit skills | ✅ | Edit inline | `PUT /api/admin/skills/:id` | `skills` | AdminCategories.jsx |
| 59 | Delete skills | ✅ | Delete button | `DELETE /api/admin/skills/:id` | `skills` + cascade | AdminCategories.jsx |
| 60 | Monitor all orders | ✅ | Table + search + filter + expand | `GET /api/admin/orders` | `orders` JOIN all | AdminOrders.jsx |
| 61 | Monitor all service requests | ✅ | Table + search + filter + expand | `GET /api/admin/service-requests` | `service_requests` JOIN all | AdminServiceRequests.jsx |
| 62 | View and manage reviews | ✅ | Table + delete | `GET /api/admin/reviews` | `reviews` | AdminReviews.jsx |
| 63 | Handle complaints | ✅ | Status update + admin note | `PATCH /api/admin/complaints/:id` | `complaints` | AdminComplaints.jsx |
| **TECHNICAL REQUIREMENTS** ||||||||
| 64 | JWT-based authentication | ✅ | Bearer token, 7-day expiry | `auth.middleware.js` | `users.password_hash` | AuthContext.jsx |
| 65 | Password hashing | ✅ | bcryptjs, cost factor 10 | `auth.controller.js` | `users.password_hash` | Register/Login |
| 66 | Role-based authorization | ✅ | `authorize()` middleware on all routes | All route files | `users.role` ENUM | ProtectedRoute.jsx |
| 67 | Input validation | ✅ | express-validator + frontend | `validate.middleware.js` | DB constraints | All forms |
| 68 | SQL injection prevention | ✅ | Parameterized queries everywhere | All controllers | — | — |
| 69 | Helmet security headers | ✅ | `app.use(helmet())` | `server.js` | — | — |
| 70 | CORS configuration | ✅ | `CLIENT_URL` env var | `server.js` | — | — |
| 71 | Atomic checkout (PostgreSQL transaction) | ✅ | BEGIN/COMMIT/ROLLBACK | `order.controller.js` | Transactions | Cart.jsx |
| 72 | Status transition validation | ✅ | validTransitions map in controllers | `order.controller.js`, `serviceRequest.controller.js` | ENUM constraints | All status pages |
| 73 | Mobile-first responsive design | ✅ | Mobile drawer, responsive grid | — | — | DashboardLayout, all pages |
| 74 | Loading states | ✅ | Skeleton shimmer + spinners | — | — | All API pages |
| 75 | Empty states | ✅ | Descriptive empty UI everywhere | — | — | All list pages |
| 76 | Error handling | ✅ | try/catch + toast + error state | All controllers | — | All forms |
| 77 | Product image upload | ✅ | Multer, local storage, 5MB limit | `POST /api/products/:id/images` | `product_images` | ImageManager in MyProducts |
| 78 | Realistic seed data | ✅ | 5 entrepreneurs, products, services, reviews | `seed.js` | All tables | Platform looks live |
| 79 | Japanese minimalist UI | ✅ | DM Sans + Playfair Display, warm off-white palette, editorial layout | — | — | index.css, all redesigned pages |
| 80 | Pagination (admin pages) | ✅ | page/limit on all admin endpoints + UI controls | Admin endpoints | OFFSET/LIMIT | AdminOrders, AdminServiceRequests, AdminReviews |
| **DOCUMENTATION** ||||||||
| 81 | README with setup instructions | ✅ | `README.md` | — | — | — |
| 82 | API documentation | ✅ | `docs/API.md` | — | — | — |
| 83 | Requirements traceability | ✅ | This document | — | — | — |
| 84 | KPI formulas documented | ✅ | In AdminDashboard + this doc | — | — | — |

---

## KPI Formulas

| KPI | Formula | Data Source |
|-----|---------|------------|
| Registered Entrepreneurs | `COUNT(*) FROM entrepreneur_profiles` | `entrepreneur_profiles` |
| Active Users | `COUNT(*) FROM users WHERE is_active = true` | `users` |
| Service Request Conversion Rate | `completed_requests / (total_requests - cancelled_requests) × 100` | `service_requests` |
| Product Sales Volume | `SUM(total_amount) WHERE status = 'completed'` | `orders` |
| Average Entrepreneur Earnings | `AVG(SUM per entrepreneur) WHERE status = 'completed'` | `orders` subquery |
| Customer Satisfaction Rating | `AVG(rating) FROM reviews` | `reviews` |

---

## Demo Accounts

| Role | Email | Password |
|------|-------|---------|
| Admin | admin@hunarhub.com | admin123 |
| Customer | arjun.customer@demo.com | demo1234 |
| Customer | meena.customer@demo.com | demo1234 |
| Tailor | ramesh.tailor@demo.com | demo1234 |
| Potter | suresh.potter@demo.com | demo1234 |
| Cobbler | abdul.cobbler@demo.com | demo1234 |
| Artisan | priya.artisan@demo.com | demo1234 |
| Small Vendor | kavitha.vendor@demo.com | demo1234 |

---

---

## Audit & Fix Pass — 2026-09-29

This matrix's ✅ marks were written by a prior pass and had not all been independently re-verified. This session audited the running app against its live database and fixed what was actually broken:

**Critical fixes:**
- `seed.js` had a SQL bug (unquoted `status` value in a complaint INSERT) that silently aborted the seed transaction — the live DB had 0 skills/services/service_requests/complaints and only 1 entrepreneur despite the seed script reporting success. Fixed and re-seeded; verified live via API (5 entrepreneurs, 16 products, real stats).
- Review submission (`POST /api/reviews`) and complaint filing (`POST /api/complaints`) trusted client-supplied `entrepreneur_id`/`against_id`, letting a user attribute a review or complaint to an arbitrary account. Both are now derived server-side from the underlying completed order/service request.
- Checkout stock decrement had no `WHERE stock_quantity >= $1` guard, allowing a race condition to drive stock negative under concurrent checkouts. Fixed with an atomic guarded UPDATE + rollback.
- `AdminUsers.jsx`, `AdminEntrepreneurs.jsx`, and `AdminComplaints.jsx` called `setState(res.data.data)` where the backend returns `{ users, total }`/`{ entrepreneurs, total }`/`{ complaints, total }`, not a bare array — `.map()` on the resulting object would throw and blank-screen all three pages. Fixed, and pagination UI added to match the other admin list pages.
- The homepage "Platform Impact" stats silently failed for every non-admin visitor because it called the admin-only `/api/admin/analytics`. Added a public `GET /api/stats/platform` endpoint.

**Hardening:** express-validator added to all routes that previously had none (products, services, cart, orders, service requests, reviews, complaints, user profile/password/addresses, admin categories/skills/verification/complaints); admin pagination `page`/`limit` params are now parsed and clamped instead of interpolated raw; the global error handler no longer leaks internal error messages in production; login/register are now rate-limited.

**Design consistency:** roughly half the app (Explore, ProductDetail, Categories, About, Cart, Orders, ServiceRequests, RequestService, MyReviews, LeaveReview, MyServices, EntrepreneurRequests, EntrepreneurOrders, EntrepreneurProfile, AdminUsers, AdminComplaints, AdminCategories, AdminEntrepreneurs) was still on generic unmigrated Tailwind-template styling (`orange-500`, `rounded-2xl`, `gray-*`, `shadow-lg`, gradients) instead of this app's actual design tokens. Migrated onto the established system; a full sweep confirms zero remaining instances of the old classes anywhere in `frontend/src`.

**Accessibility:** added `htmlFor`/`id` label pairing, `aria-label` on icon-only buttons, `aria-expanded` on collapsible triggers, `role="dialog"`/`aria-modal`/Escape-to-close/backdrop-click-close on all inline modals, and `scope="col"` on data tables, app-wide.

**Not verified this session:** live in-browser responsive/visual testing (no browser tooling was available in this environment — verified via full `npm run build` success, a static sweep for leftover legacy classes, and API-level testing of all three role journeys instead). A manual pass in a real browser at the breakpoints listed in the project spec is recommended before a live demo.

*Last verified: 2026-09-29*

---

*Generated: 2026 · HunarHub v1.0*
