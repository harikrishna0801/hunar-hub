/**
 * End-to-end authentication test (no HTTP server needed)
 * Tests: DB lookup → bcrypt verify → JWT generate → JWT verify → role check
 * Run: node src/db/test_auth.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function testLogin(email, password, expectedRole) {
  console.log(`\n--- Testing: ${email} ---`);

  const result = await pool.query(
    'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    console.log('  ❌ User not found');
    return false;
  }

  const user = result.rows[0];
  console.log(`  ✅ User found: ${user.name} (${user.role})`);

  if (!user.is_active) {
    console.log('  ❌ Account deactivated');
    return false;
  }
  console.log('  ✅ Account is active');

  const hashOk = await bcrypt.compare(password, user.password_hash);
  if (!hashOk) {
    console.log('  ❌ Password does not match hash');
    return false;
  }
  console.log('  ✅ bcrypt.compare passed');

  if (user.role !== expectedRole) {
    console.log(`  ❌ Role is ${user.role}, expected ${expectedRole}`);
    return false;
  }
  console.log(`  ✅ Role correct: ${user.role}`);

  // Generate JWT
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  console.log('  ✅ JWT generated (first 40 chars):', token.substring(0, 40) + '…');

  // Verify JWT
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log('  ✅ JWT verified: role =', decoded.role);

  // Simulate admin route authorization
  if (decoded.role === expectedRole) {
    console.log(`  ✅ Would be AUTHORIZED for /${expectedRole} routes`);
  }

  console.log(`  ✅ Login PASS → redirect to /${expectedRole === 'admin' ? 'admin' : expectedRole + '/dashboard'}`);
  return true;
}

async function run() {
  console.log('=== HunarHub Authentication Test ===');
  console.log('JWT_SECRET set:', !!process.env.JWT_SECRET);

  let allPassed = true;

  allPassed &= await testLogin('admin@hunarhub.com', 'admin123', 'admin');
  allPassed &= await testLogin('arjun.customer@demo.com', 'demo1234', 'customer');
  allPassed &= await testLogin('ramesh.tailor@demo.com', 'demo1234', 'entrepreneur');

  console.log('\n=== Summary ===');
  console.log(allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');

  await pool.end();
}

run().catch((e) => { console.error(e); pool.end(); });
