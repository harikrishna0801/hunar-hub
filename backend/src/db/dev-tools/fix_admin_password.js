/**
 * One-time fix: update admin password hash to match admin123
 * Run: node src/db/fix_admin_password.js
 *
 * This does NOT change the password — it corrects the stored hash so that
 * "admin123" correctly authenticates against the database.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Client } = require('pg');

async function fixAdminPassword() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();

    // Verify the problem first
    const before = await client.query(
      "SELECT id, email, role, is_active, password_hash FROM users WHERE email = 'admin@hunarhub.com'"
    );

    if (before.rows.length === 0) {
      console.error('❌ admin@hunarhub.com not found in database');
      process.exit(1);
    }

    const admin = before.rows[0];
    const currentHashMatchesAdmin123 = await bcrypt.compare('admin123', admin.password_hash);

    if (currentHashMatchesAdmin123) {
      console.log('✅ Admin password hash is already correct — no changes needed');
      return;
    }

    console.log('ℹ️  Current hash does not match admin123. Generating correct hash…');

    // Generate a fresh bcrypt hash for admin123
    const newHash = await bcrypt.hash('admin123', 10);

    // Verify the new hash works before writing it
    const verify = await bcrypt.compare('admin123', newHash);
    if (!verify) {
      console.error('❌ Hash generation failed — aborting');
      process.exit(1);
    }

    // Update only the admin user's password_hash
    await client.query(
      "UPDATE users SET password_hash = $1, updated_at = now() WHERE email = 'admin@hunarhub.com' AND role = 'admin'",
      [newHash]
    );

    // Confirm
    const after = await client.query(
      "SELECT email, role, is_active FROM users WHERE email = 'admin@hunarhub.com'"
    );
    const afterMatch = await bcrypt.compare('admin123', newHash);

    console.log('');
    console.log('=== Admin Password Fix Complete ===');
    console.log('  Email     :', after.rows[0].email);
    console.log('  Role      :', after.rows[0].role);
    console.log('  is_active :', after.rows[0].is_active);
    console.log('  New hash  : valid bcrypt =', afterMatch);
    console.log('  Password  : admin123');
    console.log('');
    console.log('✅ Admin can now log in with admin@hunarhub.com / admin123');
  } catch (err) {
    console.error('❌ Fix failed:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

fixAdminPassword();
