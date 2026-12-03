-- ============================================================
-- HunarHub PostgreSQL Schema
-- Run this file once to create all tables
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── ENUMs ─────────────────────────────────────────────────────

CREATE TYPE user_role AS ENUM ('customer', 'entrepreneur', 'admin');
CREATE TYPE verification_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE time_unit AS ENUM ('hours', 'days');
CREATE TYPE service_request_status AS ENUM (
  'pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'
);
CREATE TYPE order_status AS ENUM (
  'placed', 'confirmed', 'processing', 'completed', 'cancelled'
);
CREATE TYPE complaint_reference_type AS ENUM ('service_request', 'order');
CREATE TYPE complaint_status AS ENUM (
  'open', 'under_review', 'resolved', 'dismissed'
);

-- ── 1. users ─────────────────────────────────────────────────

CREATE TABLE users (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          user_role     NOT NULL,
  phone         VARCHAR(15),
  avatar_url    VARCHAR(500),
  is_active     BOOLEAN       NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role  ON users(role);

-- ── 2. addresses ─────────────────────────────────────────────

CREATE TABLE addresses (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label      VARCHAR(50),
  street     TEXT         NOT NULL,
  city       VARCHAR(100) NOT NULL,
  state      VARCHAR(100) NOT NULL,
  pincode    VARCHAR(10)  NOT NULL,
  is_default BOOLEAN      NOT NULL DEFAULT false
);

CREATE INDEX idx_addresses_user_id ON addresses(user_id);

-- ── 3. categories ────────────────────────────────────────────

CREATE TABLE categories (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL UNIQUE,
  slug        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon_url    VARCHAR(500)
);

-- ── 4. skills ────────────────────────────────────────────────

CREATE TABLE skills (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID         NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name        VARCHAR(150) NOT NULL,
  description TEXT,
  UNIQUE (category_id, name)
);

CREATE INDEX idx_skills_category_id ON skills(category_id);

-- ── 5. entrepreneur_profiles ─────────────────────────────────

CREATE TABLE entrepreneur_profiles (
  id                  UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID                NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name       VARCHAR(150)        NOT NULL,
  description         TEXT,
  location            VARCHAR(255),
  city                VARCHAR(100),
  state               VARCHAR(100),
  experience_years    SMALLINT            DEFAULT 0,
  is_verified         BOOLEAN             NOT NULL DEFAULT false,
  verification_status verification_status NOT NULL DEFAULT 'pending',
  created_at          TIMESTAMPTZ         NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ         NOT NULL DEFAULT now()
);

CREATE INDEX idx_ep_user_id             ON entrepreneur_profiles(user_id);
CREATE INDEX idx_ep_city                ON entrepreneur_profiles(city);
CREATE INDEX idx_ep_state               ON entrepreneur_profiles(state);
CREATE INDEX idx_ep_verification_status ON entrepreneur_profiles(verification_status);

-- ── 6. entrepreneur_skills (junction) ────────────────────────

CREATE TABLE entrepreneur_skills (
  entrepreneur_id UUID NOT NULL REFERENCES entrepreneur_profiles(id) ON DELETE CASCADE,
  skill_id        UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  PRIMARY KEY (entrepreneur_id, skill_id)
);

-- ── 7. services ──────────────────────────────────────────────

CREATE TABLE services (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  entrepreneur_id     UUID        NOT NULL REFERENCES entrepreneur_profiles(id) ON DELETE CASCADE,
  category_id         UUID        NOT NULL REFERENCES categories(id),
  name                VARCHAR(200) NOT NULL,
  description         TEXT,
  price               DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  estimated_time      SMALLINT    NOT NULL,
  estimated_time_unit time_unit   NOT NULL DEFAULT 'days',
  is_available        BOOLEAN     NOT NULL DEFAULT true,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_services_entrepreneur_id ON services(entrepreneur_id);
CREATE INDEX idx_services_category_id     ON services(category_id);
CREATE INDEX idx_services_is_available    ON services(is_available);

-- ── 8. products ──────────────────────────────────────────────

CREATE TABLE products (
  id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  entrepreneur_id UUID          NOT NULL REFERENCES entrepreneur_profiles(id) ON DELETE CASCADE,
  category_id     UUID          NOT NULL REFERENCES categories(id),
  name            VARCHAR(200)  NOT NULL,
  description     TEXT,
  price           DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  stock_quantity  INT           NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_available    BOOLEAN       NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_entrepreneur_id ON products(entrepreneur_id);
CREATE INDEX idx_products_category_id     ON products(category_id);
CREATE INDEX idx_products_is_available    ON products(is_available);

-- ── 9. product_images ────────────────────────────────────────

CREATE TABLE product_images (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID         NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url  VARCHAR(500) NOT NULL,
  is_primary BOOLEAN      NOT NULL DEFAULT false
);

CREATE INDEX idx_product_images_product_id ON product_images(product_id);

-- ── 10. carts ────────────────────────────────────────────────

CREATE TABLE carts (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID        NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── 11. cart_items ───────────────────────────────────────────

CREATE TABLE cart_items (
  id         UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id    UUID     NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID     NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   SMALLINT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  UNIQUE (cart_id, product_id)
);

CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);

-- ── 12. service_requests ─────────────────────────────────────

CREATE TABLE service_requests (
  id              UUID                   PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID                   NOT NULL REFERENCES users(id),
  entrepreneur_id UUID                   NOT NULL REFERENCES entrepreneur_profiles(id),
  service_id      UUID                   NOT NULL REFERENCES services(id),
  status          service_request_status NOT NULL DEFAULT 'pending',
  description     TEXT                   NOT NULL,
  budget          DECIMAL(10,2),
  scheduled_date  DATE,
  response_note   TEXT,
  created_at      TIMESTAMPTZ            NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ            NOT NULL DEFAULT now()
);

CREATE INDEX idx_sr_customer_id     ON service_requests(customer_id);
CREATE INDEX idx_sr_entrepreneur_id ON service_requests(entrepreneur_id);
CREATE INDEX idx_sr_status          ON service_requests(status);

-- ── 13. orders ───────────────────────────────────────────────

CREATE TABLE orders (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID         NOT NULL REFERENCES users(id),
  entrepreneur_id UUID         NOT NULL REFERENCES entrepreneur_profiles(id),
  status          order_status NOT NULL DEFAULT 'placed',
  total_amount    DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
  notes           TEXT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_customer_id     ON orders(customer_id);
CREATE INDEX idx_orders_entrepreneur_id ON orders(entrepreneur_id);
CREATE INDEX idx_orders_status          ON orders(status);

-- ── 14. order_items ──────────────────────────────────────────

CREATE TABLE order_items (
  id         UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   UUID          NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID          NOT NULL REFERENCES products(id),
  quantity   SMALLINT      NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ── 15. reviews ──────────────────────────────────────────────

CREATE TABLE reviews (
  id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id        UUID        NOT NULL REFERENCES users(id),
  entrepreneur_id    UUID        NOT NULL REFERENCES entrepreneur_profiles(id),
  product_id         UUID        REFERENCES products(id),
  service_request_id UUID        REFERENCES service_requests(id),
  rating             SMALLINT    NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment            TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Exactly one of product_id or service_request_id must be set
  CONSTRAINT review_reference_check CHECK (
    (product_id IS NOT NULL AND service_request_id IS NULL) OR
    (product_id IS NULL     AND service_request_id IS NOT NULL)
  ),
  -- One review per product per customer
  UNIQUE NULLS NOT DISTINCT (customer_id, product_id),
  -- One review per service request per customer
  UNIQUE NULLS NOT DISTINCT (customer_id, service_request_id)
);

CREATE INDEX idx_reviews_entrepreneur_id    ON reviews(entrepreneur_id);
CREATE INDEX idx_reviews_customer_id        ON reviews(customer_id);
CREATE INDEX idx_reviews_product_id         ON reviews(product_id);
CREATE INDEX idx_reviews_service_request_id ON reviews(service_request_id);

-- ── 16. complaints ───────────────────────────────────────────

CREATE TABLE complaints (
  id               UUID                    PRIMARY KEY DEFAULT gen_random_uuid(),
  complainant_id   UUID                    NOT NULL REFERENCES users(id),
  against_id       UUID                    NOT NULL REFERENCES users(id),
  reference_id     UUID                    NOT NULL,
  reference_type   complaint_reference_type NOT NULL,
  description      TEXT                    NOT NULL,
  status           complaint_status        NOT NULL DEFAULT 'open',
  admin_note       TEXT,
  created_at       TIMESTAMPTZ             NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ             NOT NULL DEFAULT now()
);

CREATE INDEX idx_complaints_complainant_id ON complaints(complainant_id);
CREATE INDEX idx_complaints_against_id     ON complaints(against_id);
CREATE INDEX idx_complaints_status         ON complaints(status);

-- ── Seed: default admin user ──────────────────────────────────
-- Password: admin123
INSERT INTO users (name, email, password_hash, role)
VALUES (
  'Admin',
  'admin@hunarhub.com',
  '$2b$10$c7EVgNvg0LhXQdVQ66LKnOwp6Xu3SBYDbc8kfKaTGEQqbNc82y1c.',
  'admin'
);

-- ── Seed: categories ─────────────────────────────────────────
INSERT INTO categories (name, slug, description, icon_url) VALUES
  ('Tailor',       'tailor',        'Clothing stitching and alterations',     NULL),
  ('Potter',       'potter',        'Handmade pottery and clay products',      NULL),
  ('Cobbler',      'cobbler',       'Shoe repair and leather goods',           NULL),
  ('Artisan',      'artisan',       'Handmade crafts and artwork',             NULL),
  ('Small Vendor', 'small-vendor',  'Local small-scale product sellers',       NULL);

-- ── Seed: skills per category ────────────────────────────────
-- Tailor skills
INSERT INTO skills (category_id, name) SELECT id, 'Custom Stitching'      FROM categories WHERE slug = 'tailor';
INSERT INTO skills (category_id, name) SELECT id, 'Clothing Alteration'   FROM categories WHERE slug = 'tailor';
INSERT INTO skills (category_id, name) SELECT id, 'Embroidery'            FROM categories WHERE slug = 'tailor';
INSERT INTO skills (category_id, name) SELECT id, 'Blouse Stitching'      FROM categories WHERE slug = 'tailor';
INSERT INTO skills (category_id, name) SELECT id, 'Kids Clothing'         FROM categories WHERE slug = 'tailor';

-- Potter skills
INSERT INTO skills (category_id, name) SELECT id, 'Clay Pottery'          FROM categories WHERE slug = 'potter';
INSERT INTO skills (category_id, name) SELECT id, 'Terracotta Art'        FROM categories WHERE slug = 'potter';
INSERT INTO skills (category_id, name) SELECT id, 'Decorative Pots'       FROM categories WHERE slug = 'potter';
INSERT INTO skills (category_id, name) SELECT id, 'Handmade Utensils'     FROM categories WHERE slug = 'potter';

-- Cobbler skills
INSERT INTO skills (category_id, name) SELECT id, 'Shoe Repair'           FROM categories WHERE slug = 'cobbler';
INSERT INTO skills (category_id, name) SELECT id, 'Leather Stitching'     FROM categories WHERE slug = 'cobbler';
INSERT INTO skills (category_id, name) SELECT id, 'Custom Footwear'       FROM categories WHERE slug = 'cobbler';
INSERT INTO skills (category_id, name) SELECT id, 'Bag Repair'            FROM categories WHERE slug = 'cobbler';

-- Artisan skills
INSERT INTO skills (category_id, name) SELECT id, 'Wood Carving'          FROM categories WHERE slug = 'artisan';
INSERT INTO skills (category_id, name) SELECT id, 'Jewellery Making'      FROM categories WHERE slug = 'artisan';
INSERT INTO skills (category_id, name) SELECT id, 'Fabric Art'            FROM categories WHERE slug = 'artisan';
INSERT INTO skills (category_id, name) SELECT id, 'Handmade Candles'      FROM categories WHERE slug = 'artisan';
INSERT INTO skills (category_id, name) SELECT id, 'Macramé'               FROM categories WHERE slug = 'artisan';

-- Small Vendor skills
INSERT INTO skills (category_id, name) SELECT id, 'Organic Products'      FROM categories WHERE slug = 'small-vendor';
INSERT INTO skills (category_id, name) SELECT id, 'Handmade Food Items'   FROM categories WHERE slug = 'small-vendor';
INSERT INTO skills (category_id, name) SELECT id, 'Herbal Products'       FROM categories WHERE slug = 'small-vendor';
INSERT INTO skills (category_id, name) SELECT id, 'Pickles & Preserves'   FROM categories WHERE slug = 'small-vendor';
