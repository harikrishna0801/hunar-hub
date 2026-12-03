require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function checkAdmin() {
  try {
    // 1. Check if admin user exists
    const result = await pool.query(
      "SELECT id, name, email, role, is_active, password_hash FROM users WHERE email = 'admin@hunarhub.com'"
    );

    console.log('\n=== ADMIN USER CHECK ===');
    if (result.rows.length === 0) {
      console.log('❌ PROBLEM: admin@hunarhub.com NOT FOUND in database');
      console.log('   → Need to insert admin user');
    } else {
      const u = result.rows[0];
      console.log('✅ User exists');
      console.log('   id:', u.id);
      console.log('   name:', u.name);
      console.log('   email:', u.email);
      console.log('   role:', u.role);
      console.log('   is_active:', u.is_active);
      console.log('   hash prefix:', u.password_hash ? u.password_hash.substring(0, 7) : 'NULL');
      console.log('   hash length:', u.password_hash ? u.password_hash.length : 0);

      // 2. Check role
      if (u.role !== 'admin') {
        console.log('❌ PROBLEM: role is', u.role, '— should be admin');
      } else {
        console.log('✅ Role is correct: admin');
      }

      // 3. Check is_active
      if (!u.is_active) {
        console.log('❌ PROBLEM: account is deactivated');
      } else {
        console.log('✅ Account is active');
      }

      // 4. Check hash format
      if (!u.password_hash || !u.password_hash.startsWith('$2')) {
        console.log('❌ PROBLEM: password_hash is not a valid bcrypt hash');
        console.log('   stored value:', u.password_hash);
      } else {
        console.log('✅ Hash is valid bcrypt format');

        // 5. Test password comparison for common candidates
        const candidates = ['admin123', 'password', 'admin', 'hunarhub123'];
        let matched = false;
        for (const pw of candidates) {
          const ok = await bcrypt.compare(pw, u.password_hash);
          if (ok) {
            console.log(`✅ Password match confirmed: "${pw}"`);
            matched = true;
          }
        }
        if (!matched) {
          console.log('⚠️  None of the test passwords matched the stored hash');
          console.log('   The admin hash in DB does not match any known candidate.');
        }
      }
    }

    // 6. Count all users by role
    const roles = await pool.query('SELECT role, COUNT(*) FROM users GROUP BY role');
    console.log('\n=== USER COUNTS BY ROLE ===');
    roles.rows.forEach(r => console.log(' ', r.role, ':', r.count));

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

checkAdmin();
