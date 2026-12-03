const pool = require('../config/db');
const { success, error } = require('../utils/response');

// GET /api/entrepreneurs  — browse all verified entrepreneurs (public)
const getAllEntrepreneurs = async (req, res) => {
  const { city, category, skill, search, page = 1, limit = 12 } = req.query;
  const offset = (page - 1) * limit;
  const params = [];
  const conditions = ['ep.is_verified = true', 'u.is_active = true'];
  let joinSkills = '';

  if (city) {
    params.push(`%${city}%`);
    conditions.push(`ep.city ILIKE $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(ep.business_name ILIKE $${params.length} OR u.name ILIKE $${params.length})`);
  }
  // Filter by category slug (join categories through entrepreneur_skills → services)
  if (category) {
    params.push(category);
    conditions.push(`ep.id IN (
      SELECT DISTINCT s.entrepreneur_id FROM services s
      JOIN categories c ON c.id = s.category_id
      WHERE c.slug = $${params.length}
      UNION
      SELECT DISTINCT p.entrepreneur_id FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE c.slug = $${params.length}
    )`);
  }
  // Filter by skill name
  if (skill) {
    params.push(`%${skill}%`);
    conditions.push(`ep.id IN (
      SELECT DISTINCT es.entrepreneur_id FROM entrepreneur_skills es
      JOIN skills sk ON sk.id = es.skill_id
      WHERE sk.name ILIKE $${params.length}
    )`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    params.push(limit, offset);
    const query = `
      SELECT ep.id, ep.business_name, ep.description, ep.city, ep.state,
             ep.experience_years, ep.is_verified, ep.verification_status,
             u.name, u.avatar_url,
             ROUND(AVG(r.rating)::numeric, 1) AS avg_rating,
             COUNT(DISTINCT r.id) AS total_reviews,
             MIN(s.price) AS starting_price,
             (SELECT c.name FROM services svc
              JOIN categories c ON c.id = svc.category_id
              WHERE svc.entrepreneur_id = ep.id
              LIMIT 1) AS primary_category
      FROM entrepreneur_profiles ep
      JOIN users u ON u.id = ep.user_id
      LEFT JOIN reviews r ON r.entrepreneur_id = ep.id
      LEFT JOIN services s ON s.entrepreneur_id = ep.id
      ${whereClause}
      GROUP BY ep.id, u.name, u.avatar_url
      ORDER BY avg_rating DESC NULLS LAST
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const result = await pool.query(query, params);
    return success(res, result.rows);
  } catch (err) {
    console.error('getAllEntrepreneurs error:', err);
    return error(res, 'Failed to fetch entrepreneurs', 500);
  }
};

// GET /api/entrepreneurs/:id  — public profile
const getEntrepreneurById = async (req, res) => {
  const { id } = req.params;
  try {
    const epResult = await pool.query(
      `SELECT ep.*, u.name, u.email, u.phone, u.avatar_url,
              ROUND(AVG(r.rating)::numeric, 1) AS avg_rating,
              COUNT(DISTINCT r.id) AS total_reviews
       FROM entrepreneur_profiles ep
       JOIN users u ON u.id = ep.user_id
       LEFT JOIN reviews r ON r.entrepreneur_id = ep.id
       WHERE ep.id = $1
       GROUP BY ep.id, u.name, u.email, u.phone, u.avatar_url`,
      [id]
    );

    if (epResult.rows.length === 0) {
      return error(res, 'Entrepreneur not found', 404);
    }

    const entrepreneur = epResult.rows[0];

    // Fetch their skills
    const skillsResult = await pool.query(
      `SELECT s.id, s.name, c.name AS category
       FROM entrepreneur_skills es
       JOIN skills s ON s.id = es.skill_id
       JOIN categories c ON c.id = s.category_id
       WHERE es.entrepreneur_id = $1`,
      [id]
    );
    entrepreneur.skills = skillsResult.rows;

    return success(res, entrepreneur);
  } catch (err) {
    console.error('getEntrepreneurById error:', err);
    return error(res, 'Failed to fetch entrepreneur', 500);
  }
};

// GET /api/entrepreneurs/me  — own profile (entrepreneur only)
const getMyProfile = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return error(res, 'Profile not found', 404);
    }
    return success(res, result.rows[0]);
  } catch (err) {
    console.error('getMyProfile error:', err);
    return error(res, 'Failed to fetch profile', 500);
  }
};

// PUT /api/entrepreneurs/me  — update own profile
const updateMyProfile = async (req, res) => {
  const { business_name, description, location, city, state, experience_years } = req.body;
  try {
    const result = await pool.query(
      `UPDATE entrepreneur_profiles
       SET business_name = COALESCE($1, business_name),
           description   = COALESCE($2, description),
           location      = COALESCE($3, location),
           city          = COALESCE($4, city),
           state         = COALESCE($5, state),
           experience_years = COALESCE($6, experience_years),
           updated_at    = now()
       WHERE user_id = $7
       RETURNING *`,
      [business_name, description, location, city, state, experience_years, req.user.id]
    );

    if (result.rows.length === 0) {
      return error(res, 'Profile not found', 404);
    }
    return success(res, result.rows[0], 'Profile updated');
  } catch (err) {
    console.error('updateMyProfile error:', err);
    return error(res, 'Failed to update profile', 500);
  }
};

// POST /api/entrepreneurs/me/skills  — add skill
const addSkill = async (req, res) => {
  const { skill_id } = req.body;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    await pool.query(
      `INSERT INTO entrepreneur_skills (entrepreneur_id, skill_id)
       VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [ep.rows[0].id, skill_id]
    );
    return success(res, {}, 'Skill added');
  } catch (err) {
    console.error('addSkill error:', err);
    return error(res, 'Failed to add skill', 500);
  }
};

// DELETE /api/entrepreneurs/me/skills/:skillId  — remove skill
const removeSkill = async (req, res) => {
  const { skillId } = req.params;
  try {
    const ep = await pool.query(
      'SELECT id FROM entrepreneur_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (ep.rows.length === 0) return error(res, 'Profile not found', 404);

    await pool.query(
      'DELETE FROM entrepreneur_skills WHERE entrepreneur_id = $1 AND skill_id = $2',
      [ep.rows[0].id, skillId]
    );
    return success(res, {}, 'Skill removed');
  } catch (err) {
    console.error('removeSkill error:', err);
    return error(res, 'Failed to remove skill', 500);
  }
};

module.exports = {
  getAllEntrepreneurs,
  getEntrepreneurById,
  getMyProfile,
  updateMyProfile,
  addSkill,
  removeSkill,
};
