/**
 * Attach the bundled demo photos (frontend/public/images/products/) to the
 * existing seed products. Idempotent: products that already have any image
 * (e.g. entrepreneur uploads) are left untouched.
 *
 * Usage: npm run seed:images
 */
require('dotenv').config();
const pool = require('../config/db');

const IMG = '/images/products';

// [product name, business name, image path]
const MAPPING = [
  ['Handcrafted Leather Wallet',            "Hamid's Leather & Shoe Works", 'cobbler/handcrafted-leather-wallet.jpg'],
  ['Juttis — Traditional Leather Footwear', "Hamid's Leather & Shoe Works", 'cobbler/embroidered-leather-juttis.jpg'],
  ['Leather Belt (Handmade)',               "Hamid's Leather & Shoe Works", 'cobbler/handmade-leather-belt.jpg'],
  ['Homemade Tamarind Rice Paste',          "Kavitha's Home Kitchen",       'small-vendor/tamarind-rice-paste.jpg'],
  ['Mango Avakaya Pickle (500g)',           "Kavitha's Home Kitchen",       'small-vendor/mango-avakaya-pickle.jpg'],
  ['Mixed Vegetable Pickle Combo',          "Kavitha's Home Kitchen",       'small-vendor/mixed-vegetable-pickle-jars.jpg'],
  ['Clay Water Pitcher (Matka)',            'Prajapati Pottery Works',      'potter/clay-water-pitcher-matka.jpg'],
  ['Decorative Terracotta Diya Set',        'Prajapati Pottery Works',      'potter/terracotta-diya-set.jpg'],
  ['Handmade Terracotta Pot Set',           'Prajapati Pottery Works',      'potter/terracotta-pot-set.jpg'],
  ['Macramé Plant Hanger',                  "Priya's Craft Studio",         'artisan/macrame-wall-hanging.jpg'],
  ['Soy Wax Handmade Candle Set',           "Priya's Craft Studio",         'artisan/soy-wax-candle-set.jpg'],
  ['Terracotta Jewellery Set',              "Priya's Craft Studio",         'artisan/handmade-clay-pendants.jpg'],
  ["Children's School Uniform Set",         "Ramesh's Tailoring House",     'tailor/school-uniform.jpg'],
  ['Hand-Embroidered Blouse',               "Ramesh's Tailoring House",     'tailor/hand-embroidered-blouse.jpg'],
  ['Handloom Cotton Kurta',                 "Ramesh's Tailoring House",     'tailor/handloom-cotton-kurta.jpg'],
];

(async () => {
  let added = 0;
  for (const [name, business, file] of MAPPING) {
    const { rows } = await pool.query(
      `SELECT p.id, (SELECT COUNT(*) FROM product_images i WHERE i.product_id = p.id) AS n
       FROM products p JOIN entrepreneur_profiles ep ON ep.id = p.entrepreneur_id
       WHERE p.name = $1 AND ep.business_name = $2`,
      [name, business]
    );
    if (!rows.length) { console.log(`- not found: ${name}`); continue; }
    for (const r of rows) {
      if (Number(r.n) > 0) { console.log(`= has image: ${name}`); continue; }
      await pool.query(
        'INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, true)',
        [r.id, `${IMG}/${file}`]
      );
      console.log(`+ ${name} -> ${IMG}/${file}`);
      added++;
    }
  }
  console.log(`Done. ${added} image(s) added.`);
  await pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
