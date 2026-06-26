const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const pool = require('./db');
const { signToken, requireAuth } = require('./auth');
const { computeEntry } = require('./macros');
const program = require('./program');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

const ok = (res, data) => res.json(data);
const fail = (res, code, msg) => res.status(code).json({ error: msg });

/* ───────────────────────── AUTH ───────────────────────── */

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || password.length < 6) return fail(res, 400, 'Email and a 6+ char password are required');
    const exists = await pool.query('SELECT id FROM users WHERE email=$1', [email.toLowerCase()]);
    if (exists.rows.length) return fail(res, 409, 'Account already exists');
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1,$2) RETURNING id, email',
      [email.toLowerCase(), hash]
    );
    const user = rows[0];
    await pool.query('INSERT INTO settings (user_id) VALUES ($1)', [user.id]);
    ok(res, { token: signToken(user), user });
  } catch (e) { console.error(e); fail(res, 500, 'Registration failed'); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [(email || '').toLowerCase()]);
    if (!rows.length) return fail(res, 401, 'Invalid credentials');
    const match = await bcrypt.compare(password || '', rows[0].password_hash);
    if (!match) return fail(res, 401, 'Invalid credentials');
    const user = { id: rows[0].id, email: rows[0].email };
    ok(res, { token: signToken(user), user });
  } catch (e) { console.error(e); fail(res, 500, 'Login failed'); }
});

/* ───────────────────────── PROGRAM (static reference data) ───────────────────────── */

app.get('/api/program', (req, res) => {
  ok(res, {
    weekDays: program.WEEK_DAYS, absDays: program.ABS_DAYS, runDays: program.RUN_DAYS,
    train: program.TRAIN, mealPlan: program.MEAL_PLAN, supplements: program.SUPPLEMENTS, issb: program.ISSB,
  });
});

/* ───────────────────────── SETTINGS ───────────────────────── */

app.get('/api/settings', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM settings WHERE user_id=$1', [req.userId]);
  if (!rows.length) {
    await pool.query('INSERT INTO settings (user_id) VALUES ($1)', [req.userId]);
    return ok(res, { calorie_target: 2200, protein_target: 148, water_target: 3500, start_date: null });
  }
  ok(res, rows[0]);
});

app.put('/api/settings', requireAuth, async (req, res) => {
  const { calorie_target, protein_target, water_target, start_date } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO settings (user_id, calorie_target, protein_target, water_target, start_date)
     VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (user_id) DO UPDATE SET calorie_target=$2, protein_target=$3, water_target=$4, start_date=$5
     RETURNING *`,
    [req.userId, calorie_target || 2200, protein_target || 148, water_target || 3500, start_date || null]
  );
  ok(res, rows[0]);
});

/* ───────────────────────── LOG ENTRIES (water/zinc/egg/roti/milk/yogurt/meat/food/gemini) ───────────────────────── */

app.get('/api/logs', requireAuth, async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const { rows } = await pool.query(
    'SELECT * FROM log_entries WHERE user_id=$1 AND entry_date=$2 ORDER BY created_at ASC',
    [req.userId, date]
  );
  ok(res, rows);
});

app.post('/api/logs', requireAuth, async (req, res) => {
  try {
    const date = req.body.date || new Date().toISOString().slice(0, 10);
    const computed = computeEntry(req.body);
    const { rows } = await pool.query(
      `INSERT INTO log_entries (user_id, entry_date, type, label, payload, kcal, protein, fat, fiber, image_url, confidence)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [req.userId, date, computed.type, computed.label, computed.payload, computed.kcal, computed.protein, computed.fat, computed.fiber, computed.imageUrl || null, computed.confidence || null]
    );
    ok(res, rows[0]);
  } catch (e) { console.error(e); fail(res, 400, e.message); }
});

app.delete('/api/logs/:id', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM log_entries WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]);
  ok(res, { deleted: true });
});

app.delete('/api/logs', requireAuth, async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  await pool.query('DELETE FROM log_entries WHERE user_id=$1 AND entry_date=$2', [req.userId, date]);
  ok(res, { cleared: true });
});

/* ───────────────────────── GEMINI: estimate calories from a food photo ───────────────────────── */

app.post('/api/gemini/estimate', requireAuth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return fail(res, 400, 'No photo uploaded (field name: photo)');
    if (!process.env.GEMINI_API_KEY) return fail(res, 500, 'GEMINI_API_KEY is not configured on the server');

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const base64 = req.file.buffer.toString('base64');
    const prompt = `You are a nutrition estimation assistant. Look at this food photo and estimate its nutrition.
Account for visible portion size, oil/ghee content, and any Pakistani/South Asian dishes if relevant.
Respond with ONLY raw JSON (no markdown fences, no prose) in exactly this shape:
{"name":"short dish name","serving":"estimated portion, e.g. '1 bowl (~300g)'","kcal":number,"protein":number,"fat":number,"fiber":number,"confidence":"low|medium|high","notes":"one short sentence on assumptions made"}`;

    const result = await model.generateContent([
      { inlineData: { mimeType: req.file.mimetype || 'image/jpeg', data: base64 } },
      { text: prompt },
    ]);

    let text = result.response.text().trim();
    text = text.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();

    let parsed;
    try { parsed = JSON.parse(text); }
    catch (e) { return fail(res, 502, 'Gemini returned a non-JSON response, please retake the photo'); }

    ok(res, {
      name: parsed.name || 'Estimated food',
      serving: parsed.serving || '',
      kcal: Math.round(Number(parsed.kcal) || 0),
      protein: Math.round(Number(parsed.protein) || 0),
      fat: Math.round(Number(parsed.fat) || 0),
      fiber: Math.round(Number(parsed.fiber) || 0),
      confidence: parsed.confidence || 'medium',
      notes: parsed.notes || '',
    });
  } catch (e) {
    console.error('Gemini estimate failed:', e);
    fail(res, 500, 'Could not analyze the photo. Try again.');
  }
});

/* ───────────────────────── FOOD LIBRARY ───────────────────────── */

app.get('/api/food-library', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM food_library WHERE user_id=$1 ORDER BY created_at ASC', [req.userId]);
  ok(res, rows);
});

app.post('/api/food-library', requireAuth, async (req, res) => {
  const { name, serving, kcal, protein, fat, fiber } = req.body;
  if (!name) return fail(res, 400, 'Name is required');
  const { rows } = await pool.query(
    `INSERT INTO food_library (user_id, name, serving, kcal, protein, fat, fiber) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [req.userId, name, serving || '', kcal || 0, protein || 0, fat || 0, fiber || 0]
  );
  ok(res, rows[0]);
});

app.delete('/api/food-library/:id', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM food_library WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]);
  ok(res, { deleted: true });
});

/* ───────────────────────── WEIGHT LOG ───────────────────────── */

app.get('/api/weight', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM weight_log WHERE user_id=$1 ORDER BY logged_at ASC', [req.userId]);
  ok(res, rows);
});

app.post('/api/weight', requireAuth, async (req, res) => {
  const kg = Number(req.body.kg);
  if (!kg || kg <= 0) return fail(res, 400, 'Valid weight (kg) required');
  const { rows } = await pool.query('INSERT INTO weight_log (user_id, kg) VALUES ($1,$2) RETURNING *', [req.userId, kg]);
  ok(res, rows[0]);
});

app.delete('/api/weight/:id', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM weight_log WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]);
  ok(res, { deleted: true });
});

/* ───────────────────────── FREQUENCY TRACKER ───────────────────────── */

app.get('/api/freq', requireAuth, async (req, res) => {
  const weekKey = req.query.weekKey;
  const { rows } = await pool.query(
    weekKey ? 'SELECT * FROM freq_log WHERE user_id=$1 AND week_key=$2 ORDER BY logged_at ASC' : 'SELECT * FROM freq_log WHERE user_id=$1 ORDER BY logged_at ASC',
    weekKey ? [req.userId, weekKey] : [req.userId]
  );
  ok(res, rows);
});

app.post('/api/freq', requireAuth, async (req, res) => {
  const { weekKey } = req.body;
  if (!weekKey) return fail(res, 400, 'weekKey required');
  const { rows } = await pool.query('INSERT INTO freq_log (user_id, week_key) VALUES ($1,$2) RETURNING *', [req.userId, weekKey]);
  ok(res, rows[0]);
});

app.delete('/api/freq/:id', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM freq_log WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]);
  ok(res, { deleted: true });
});

/* ───────────────────────── KEGEL LOG ───────────────────────── */

app.get('/api/kegel', requireAuth, async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const { rows } = await pool.query('SELECT * FROM kegel_log WHERE user_id=$1 AND entry_date=$2 ORDER BY logged_at ASC', [req.userId, date]);
  ok(res, rows);
});

app.post('/api/kegel', requireAuth, async (req, res) => {
  const date = req.body.date || new Date().toISOString().slice(0, 10);
  const session = Number(req.body.session) || 1;
  const { rows } = await pool.query('INSERT INTO kegel_log (user_id, entry_date, session) VALUES ($1,$2,$3) RETURNING *', [req.userId, date, session]);
  ok(res, rows[0]);
});

app.delete('/api/kegel/:id', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM kegel_log WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]);
  ok(res, { deleted: true });
});

/* ───────────────────────── SUPPLEMENT LOG ───────────────────────── */

app.get('/api/supplements', requireAuth, async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const { rows } = await pool.query('SELECT * FROM supplement_log WHERE user_id=$1 AND entry_date=$2', [req.userId, date]);
  ok(res, rows);
});

app.post('/api/supplements/toggle', requireAuth, async (req, res) => {
  const date = req.body.date || new Date().toISOString().slice(0, 10);
  const idx = Number(req.body.index);
  const existing = await pool.query('SELECT id FROM supplement_log WHERE user_id=$1 AND entry_date=$2 AND supplement_index=$3', [req.userId, date, idx]);
  if (existing.rows.length) {
    await pool.query('DELETE FROM supplement_log WHERE id=$1', [existing.rows[0].id]);
    return ok(res, { checked: false });
  }
  await pool.query('INSERT INTO supplement_log (user_id, entry_date, supplement_index) VALUES ($1,$2,$3)', [req.userId, date, idx]);
  ok(res, { checked: true });
});

/* ───────────────────────── SET CHECKS (training screen) ───────────────────────── */

app.get('/api/set-checks', requireAuth, async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const dayKey = req.query.dayKey;
  const { rows } = await pool.query('SELECT * FROM set_checks WHERE user_id=$1 AND entry_date=$2 AND day_key=$3', [req.userId, date, dayKey]);
  ok(res, rows);
});

app.post('/api/set-checks/toggle', requireAuth, async (req, res) => {
  const date = req.body.date || new Date().toISOString().slice(0, 10);
  const { dayKey, exerciseIndex, setNumber } = req.body;
  const existing = await pool.query(
    'SELECT id FROM set_checks WHERE user_id=$1 AND entry_date=$2 AND day_key=$3 AND exercise_index=$4 AND set_number=$5',
    [req.userId, date, dayKey, exerciseIndex, setNumber]
  );
  if (existing.rows.length) {
    await pool.query('DELETE FROM set_checks WHERE id=$1', [existing.rows[0].id]);
    return ok(res, { checked: false });
  }
  await pool.query(
    'INSERT INTO set_checks (user_id, entry_date, day_key, exercise_index, set_number) VALUES ($1,$2,$3,$4,$5)',
    [req.userId, date, dayKey, exerciseIndex, setNumber]
  );
  ok(res, { checked: true });
});

app.get('/api/health', (req, res) => ok(res, { status: 'ok', time: new Date().toISOString() }));

module.exports = app;
