/**
 * HunarHub Realistic Seed Data
 * Run: node src/db/seed.js
 *
 * Creates:
 *   - 5 verified entrepreneurs (1 per category)
 *   - 3 products per entrepreneur
 *   - 2 services per entrepreneur
 *   - 2 customers
 *   - Sample orders + service requests + reviews + complaints
 */

require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const hash = (pw) => bcrypt.hash(pw, 10);

async function seed() {
  await client.connect();
  console.log('✅ Connected');

  try {
    await client.query('BEGIN');

    // ── Fetch category IDs ──────────────────────────────────
    const catResult = await client.query('SELECT id, slug FROM categories');
    const cats = {};
    catResult.rows.forEach((r) => { cats[r.slug] = r.id; });

    // ── Fetch skill IDs (a few per category) ───────────────
    const skillResult = await client.query('SELECT id, name, category_id FROM skills');
    const skillsByName = {};
    skillResult.rows.forEach((s) => { skillsByName[s.name] = s.id; });

    // ── Helper: create user ─────────────────────────────────
    const createUser = async (name, email, role, phone) => {
      const pw = await hash('demo1234');
      const r = await client.query(
        `INSERT INTO users (name, email, password_hash, role, phone)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (email) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
        [name, email, pw, role, phone]
      );
      return r.rows[0].id;
    };

    // ── Entrepreneurs ───────────────────────────────────────
    const entrepreneurs = [
      {
        name: 'Ramesh Kumar',
        email: 'ramesh.tailor@demo.com',
        phone: '9876543210',
        business_name: 'Ramesh\'s Tailoring House',
        description: 'Third-generation tailor from Hyderabad with over 20 years of experience. Specialising in custom ethnic wear, bridal blouses, and school uniforms. Every stitch tells a story.',
        city: 'Hyderabad', state: 'Telangana', location: 'Begumpet, Hyderabad',
        experience_years: 20, category: 'tailor',
        skills: ['Custom Stitching', 'Blouse Stitching', 'Embroidery'],
        services: [
          { name: 'Custom Blouse Stitching', description: 'Handcrafted blouse stitching for all occasions. Measurements taken carefully.', price: 500, estimated_time: 3, estimated_time_unit: 'days' },
          { name: 'Clothing Alteration', description: 'Quick and precise alterations for all garment types.', price: 200, estimated_time: 1, estimated_time_unit: 'days' },
        ],
        products: [
          { name: 'Hand-Embroidered Blouse', description: 'Silk blouse with traditional hand embroidery. Available in multiple sizes.', price: 1200, stock: 8 },
          { name: 'Handloom Cotton Kurta', description: 'Breathable handloom cotton kurta, perfect for daily wear.', price: 850, stock: 15 },
          { name: 'Children\'s School Uniform Set', description: 'Complete school uniform set stitched to exact measurements.', price: 600, stock: 20 },
        ],
      },
      {
        name: 'Suresh Prajapati',
        email: 'suresh.potter@demo.com',
        phone: '9876543211',
        business_name: 'Prajapati Pottery Works',
        description: 'Kumhar by tradition, artist by passion. Our family has been crafting pottery for five generations in Jaipur. We create everything from earthen pots to decorative art pieces.',
        city: 'Jaipur', state: 'Rajasthan', location: 'Sanganer, Jaipur',
        experience_years: 15, category: 'potter',
        skills: ['Clay Pottery', 'Terracotta Art', 'Decorative Pots'],
        services: [
          { name: 'Custom Pottery Order', description: 'Custom-designed clay pottery for homes, gifting, or events. Minimum order 5 pieces.', price: 300, estimated_time: 7, estimated_time_unit: 'days' },
          { name: 'Pottery Workshop', description: 'Learn the art of pottery in a 2-hour hands-on session.', price: 800, estimated_time: 2, estimated_time_unit: 'hours' },
        ],
        products: [
          { name: 'Handmade Terracotta Pot Set', description: 'Set of 3 beautifully painted terracotta pots. Perfect for home décor.', price: 750, stock: 12 },
          { name: 'Clay Water Pitcher (Matka)', description: 'Traditional clay matka that keeps water naturally cool.', price: 350, stock: 25 },
          { name: 'Decorative Terracotta Diya Set', description: 'Hand-painted diyas with intricate designs. Set of 12.', price: 450, stock: 30 },
        ],
      },
      {
        name: 'Abdul Hamid',
        email: 'abdul.cobbler@demo.com',
        phone: '9876543212',
        business_name: 'Hamid\'s Leather & Shoe Works',
        description: 'Master cobbler with 25 years in leather craftsmanship. From resoling your favourite pair to crafting custom leather goods — quality and care in every service.',
        city: 'Agra', state: 'Uttar Pradesh', location: 'Taj Ganj, Agra',
        experience_years: 25, category: 'cobbler',
        skills: ['Shoe Repair', 'Leather Stitching', 'Custom Footwear'],
        services: [
          { name: 'Full Shoe Repair & Resoling', description: 'Complete shoe repair including sole replacement, heel fixing, and polish.', price: 350, estimated_time: 2, estimated_time_unit: 'days' },
          { name: 'Custom Leather Sandal', description: 'Bespoke sandals made from genuine leather to your exact measurements.', price: 1500, estimated_time: 5, estimated_time_unit: 'days' },
        ],
        products: [
          { name: 'Handcrafted Leather Wallet', description: 'Slim genuine leather wallet with 6 card slots. Stitched by hand.', price: 650, stock: 20 },
          { name: 'Leather Belt (Handmade)', description: 'Full-grain leather belt with brass buckle. Customisable length.', price: 800, stock: 15 },
          { name: 'Juttis — Traditional Leather Footwear', description: 'Hand-embroidered leather juttis in vibrant designs.', price: 1100, stock: 10 },
        ],
      },
      {
        name: 'Priya Nair',
        email: 'priya.artisan@demo.com',
        phone: '9876543213',
        business_name: 'Priya\'s Craft Studio',
        description: 'Kerala-based artisan creating handcrafted jewellery, home décor, and sustainable crafts from natural materials. Each piece carries the warmth of Indian tradition.',
        city: 'Kochi', state: 'Kerala', location: 'Fort Kochi, Kochi',
        experience_years: 8, category: 'artisan',
        skills: ['Jewellery Making', 'Fabric Art', 'Handmade Candles'],
        services: [
          { name: 'Custom Jewellery Design', description: 'Bespoke jewellery crafted from terracotta, wood, and natural beads.', price: 900, estimated_time: 4, estimated_time_unit: 'days' },
          { name: 'Macramé Wall Hanging', description: 'Custom macramé wall art in your preferred size and colour palette.', price: 1200, estimated_time: 5, estimated_time_unit: 'days' },
        ],
        products: [
          { name: 'Terracotta Jewellery Set', description: 'Handpainted terracotta necklace and earring set. Lightweight and eco-friendly.', price: 680, stock: 18 },
          { name: 'Soy Wax Handmade Candle Set', description: 'Set of 4 handcrafted soy wax candles with natural fragrances.', price: 550, stock: 22 },
          { name: 'Macramé Plant Hanger', description: 'Bohemian-style macramé hanger for indoor plants.', price: 420, stock: 25 },
        ],
      },
      {
        name: 'Kavitha Devi',
        email: 'kavitha.vendor@demo.com',
        phone: '9876543214',
        business_name: 'Kavitha\'s Home Kitchen',
        description: 'Home-based food artisan from Chennai making authentic South Indian pickles, chutneys, and preserves using traditional family recipes and no preservatives.',
        city: 'Chennai', state: 'Tamil Nadu', location: 'Anna Nagar, Chennai',
        experience_years: 10, category: 'small-vendor',
        skills: ['Pickles & Preserves', 'Handmade Food Items', 'Organic Products'],
        services: [
          { name: 'Custom Pickle Order (Bulk)', description: 'Bulk orders of traditional pickles for events, weddings, and gifting.', price: 400, estimated_time: 3, estimated_time_unit: 'days' },
          { name: 'South Indian Meal Prep', description: 'Weekly meal prep service — authentic homemade gravies and curries.', price: 700, estimated_time: 1, estimated_time_unit: 'days' },
        ],
        products: [
          { name: 'Mango Avakaya Pickle (500g)', description: 'Traditional Andhra-style raw mango pickle. Stone-ground spices, no preservatives.', price: 280, stock: 40 },
          { name: 'Homemade Tamarind Rice Paste', description: 'Ready-to-use tamarind rice paste (puliyodarai). 250g jar.', price: 180, stock: 35 },
          { name: 'Mixed Vegetable Pickle Combo', description: 'Assorted pickle pack: mango, lime, and garlic. 3 × 200g jars.', price: 450, stock: 20 },
        ],
      },
    ];

    const epIds = [];

    for (const ep of entrepreneurs) {
      // Create user
      const userId = await createUser(ep.name, ep.email, 'entrepreneur', ep.phone);

      // Create/update entrepreneur profile
      const epResult = await client.query(
        `INSERT INTO entrepreneur_profiles
           (user_id, business_name, description, city, state, location, experience_years, is_verified, verification_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,true,'approved')
         ON CONFLICT (user_id) DO UPDATE SET
           business_name=EXCLUDED.business_name,
           description=EXCLUDED.description,
           city=EXCLUDED.city, state=EXCLUDED.state, location=EXCLUDED.location,
           experience_years=EXCLUDED.experience_years,
           is_verified=true, verification_status='approved',
           updated_at=now()
         RETURNING id`,
        [userId, ep.business_name, ep.description, ep.city, ep.state, ep.location, ep.experience_years]
      );
      const epId = epResult.rows[0].id;
      epIds.push({ epId, userId, category: ep.category, name: ep.name });

      // Add skills
      for (const skillName of ep.skills) {
        const skillId = skillsByName[skillName];
        if (skillId) {
          await client.query(
            'INSERT INTO entrepreneur_skills (entrepreneur_id, skill_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
            [epId, skillId]
          );
        }
      }

      // Add services
      const serviceIds = [];
      for (const svc of ep.services) {
        const catId = cats[ep.category];
        const svcResult = await client.query(
          `INSERT INTO services (entrepreneur_id, category_id, name, description, price, estimated_time, estimated_time_unit, is_available)
           VALUES ($1,$2,$3,$4,$5,$6,$7,true)
           ON CONFLICT DO NOTHING RETURNING id`,
          [epId, catId, svc.name, svc.description, svc.price, svc.estimated_time, svc.estimated_time_unit]
        );
        if (svcResult.rows.length > 0) serviceIds.push(svcResult.rows[0].id);
      }
      epIds[epIds.length - 1].serviceIds = serviceIds;

      // Add products
      const productIds = [];
      for (const prod of ep.products) {
        const catId = cats[ep.category];
        const pResult = await client.query(
          `INSERT INTO products (entrepreneur_id, category_id, name, description, price, stock_quantity, is_available)
           VALUES ($1,$2,$3,$4,$5,$6,true)
           ON CONFLICT DO NOTHING RETURNING id`,
          [epId, catId, prod.name, prod.description, prod.price, prod.stock]
        );
        if (pResult.rows.length > 0) productIds.push(pResult.rows[0].id);
      }
      epIds[epIds.length - 1].productIds = productIds;
    }

    // ── Demo Customers ────────────────────────────────────
    const customer1Id = await createUser('Arjun Sharma', 'arjun.customer@demo.com', 'customer', '9988776655');
    const customer2Id = await createUser('Meena Reddy', 'meena.customer@demo.com', 'customer', '9988776644');

    // ── Sample Service Requests ───────────────────────────
    // Completed service request (for review testing)
    const srResult = await client.query(
      `INSERT INTO service_requests (customer_id, entrepreneur_id, service_id, status, description, budget, response_note)
       VALUES ($1,$2,$3,'completed','Need a custom blouse stitched for a wedding ceremony. Size M, silk fabric.',500,'Completed on time. Customer was satisfied.')
       ON CONFLICT DO NOTHING RETURNING id`,
      [customer1Id, epIds[0].epId, epIds[0].serviceIds[0]]
    );

    // Pending service request
    await client.query(
      `INSERT INTO service_requests (customer_id, entrepreneur_id, service_id, status, description, budget)
       VALUES ($1,$2,$3,'pending','Need 3 terracotta pots for my living room. Prefer earthy tones.',1000)
       ON CONFLICT DO NOTHING`,
      [customer2Id, epIds[1].epId, epIds[1].serviceIds[0]]
    );

    // Accepted request
    await client.query(
      `INSERT INTO service_requests (customer_id, entrepreneur_id, service_id, status, description, response_note)
       VALUES ($1,$2,$3,'accepted','Full repair for my leather Oxford shoes — sole is worn out.','Will be ready in 2 days.')
       ON CONFLICT DO NOTHING`,
      [customer1Id, epIds[2].epId, epIds[2].serviceIds[0]]
    );

    // ── Sample Orders ─────────────────────────────────────
    // Completed order for customer1
    const orderResult = await client.query(
      `INSERT INTO orders (customer_id, entrepreneur_id, status, total_amount)
       VALUES ($1,$2,'completed',1750) ON CONFLICT DO NOTHING RETURNING id`,
      [customer1Id, epIds[1].epId]
    );
    if (orderResult.rows.length > 0 && epIds[1].productIds.length >= 2) {
      const orderId = orderResult.rows[0].id;
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,2,750) ON CONFLICT DO NOTHING',
        [orderId, epIds[1].productIds[0]]
      );
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,1,350) ON CONFLICT DO NOTHING',
        [orderId, epIds[1].productIds[1]]
      );
    }

    // Processing order for customer2
    const order2Result = await client.query(
      `INSERT INTO orders (customer_id, entrepreneur_id, status, total_amount)
       VALUES ($1,$2,'processing',680) ON CONFLICT DO NOTHING RETURNING id`,
      [customer2Id, epIds[3].epId]
    );
    if (order2Result.rows.length > 0 && epIds[3].productIds.length > 0) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,1,680) ON CONFLICT DO NOTHING',
        [order2Result.rows[0].id, epIds[3].productIds[0]]
      );
    }

    // Placed order
    const order3Result = await client.query(
      `INSERT INTO orders (customer_id, entrepreneur_id, status, total_amount)
       VALUES ($1,$2,'placed',560) ON CONFLICT DO NOTHING RETURNING id`,
      [customer1Id, epIds[4].epId]
    );
    if (order3Result.rows.length > 0 && epIds[4].productIds.length >= 2) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,2,280) ON CONFLICT DO NOTHING',
        [order3Result.rows[0].id, epIds[4].productIds[0]]
      );
    }

    // ── Reviews ───────────────────────────────────────────
    // Review on completed service request
    if (srResult.rows.length > 0) {
      await client.query(
        `INSERT INTO reviews (customer_id, entrepreneur_id, service_request_id, rating, comment)
         VALUES ($1,$2,$3,5,'Excellent work! Ramesh is incredibly skilled. The blouse was ready before the deadline and the stitching quality is outstanding.')
         ON CONFLICT DO NOTHING`,
        [customer1Id, epIds[0].epId, srResult.rows[0].id]
      );
    }

    // Review on completed order
    if (orderResult.rows.length > 0 && epIds[1].productIds.length > 0) {
      await client.query(
        `INSERT INTO reviews (customer_id, entrepreneur_id, product_id, rating, comment)
         VALUES ($1,$2,$3,5,'Beautiful terracotta pots! They arrived well-packed and look stunning in my home. Suresh is a true artist.')
         ON CONFLICT DO NOTHING`,
        [customer1Id, epIds[1].epId, epIds[1].productIds[0]]
      );
    }

    // More reviews for better analytics (only if customer2 hasn't already reviewed this product)
    if (epIds[2].productIds?.length > 0) {
      await client.query(
        `INSERT INTO reviews (customer_id, entrepreneur_id, product_id, rating, comment)
         VALUES ($1,$2,$3,4,'Good quality leather wallet. Fast delivery and well-crafted.')
         ON CONFLICT DO NOTHING`,
        [customer2Id, epIds[2].epId, epIds[2].productIds[0]]
      );
    }

    // ── Sample Complaint ──────────────────────────────────
    if (orderResult.rows.length > 0) {
      await client.query(
        `INSERT INTO complaints (complainant_id, against_id, reference_id, reference_type, description, status)
         VALUES ($1,$2,$3,'order','The order arrived with one item missing. Please look into this.','open')
         ON CONFLICT DO NOTHING`,
        [customer1Id, epIds[1].userId, orderResult.rows[0].id]
      );
    }

    await client.query('COMMIT');
    console.log('✅ Seed data inserted successfully');
    console.log('');
    console.log('Demo accounts (password: demo1234):');
    console.log('  Customers:');
    console.log('    arjun.customer@demo.com');
    console.log('    meena.customer@demo.com');
    console.log('  Entrepreneurs:');
    entrepreneurs.forEach((e) => console.log(`    ${e.email}`));
    console.log('  Admin: admin@hunarhub.com / admin123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err.message);
    throw err;
  } finally {
    await client.end();
  }
}

seed().catch((e) => { console.error(e); process.exit(1); });
