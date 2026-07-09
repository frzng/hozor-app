// سرور حضور و غذا - Express + PostgreSQL (برای دیپلوی روی Render با دیتابیس دائمی)
const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3210;

if (!process.env.DATABASE_URL) {
  console.error('❌ متغیر محیطی DATABASE_URL تنظیم نشده. آدرس اتصال دیتابیس پستگرس را در Environment Variables تنظیم کن.');
}

// روی Render باید ssl فعال باشه؛ برای اجرای محلی می‌تونی DATABASE_URL بدون ssl بدی
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost')
    ? false
    : { rejectUnauthorized: false }
});

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ساخت جدول در صورت نبود (یک ردیف تکی که کل داده رو به‌صورت JSON نگه می‌داره)
async function ensureTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_state (
      id INTEGER PRIMARY KEY DEFAULT 1,
      data JSONB NOT NULL DEFAULT '{"people":[],"attendance":{}}'::jsonb,
      updated_at TIMESTAMP DEFAULT now()
    );
  `);
  const { rows } = await pool.query('SELECT id FROM app_state WHERE id = 1');
  if (rows.length === 0) {
    await pool.query(
      "INSERT INTO app_state (id, data) VALUES (1, '{\"people\":[],\"attendance\":{}}'::jsonb)"
    );
  }
}

// خواندن کل داده
app.get('/api/data', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT data FROM app_state WHERE id = 1');
    res.json(rows[0] ? rows[0].data : { people: [], attendance: {} });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'خطا در خواندن داده از دیتابیس' });
  }
});

// ذخیره کل داده (بازنویسی کامل ردیف - چون حجم داده کوچیکه، ساده‌ترین و مطمئن‌ترین راهه)
app.post('/api/data', async (req, res) => {
  try {
    const people = Array.isArray(req.body.people) ? req.body.people : [];
    const attendance = (req.body.attendance && typeof req.body.attendance === 'object') ? req.body.attendance : {};
    const payload = JSON.stringify({ people, attendance });
    await pool.query(
      'UPDATE app_state SET data = $1::jsonb, updated_at = now() WHERE id = 1',
      [payload]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'خطا در ذخیره داده در دیتابیس' });
  }
});

// بکاپ‌گیری ساده: خروجی خام JSON برای دانلود
app.get('/api/backup', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT data FROM app_state WHERE id = 1');
    res.setHeader('Content-Disposition', 'attachment; filename="backup-hozor-ghaza.json"');
    res.json(rows[0] ? rows[0].data : { people: [], attendance: {} });
  } catch (e) {
    res.status(500).json({ error: 'خطا در تهیه بکاپ' });
  }
});

ensureTable()
  .then(() => {
    app.listen(PORT, () => console.log('✅ سرور حضور و غذا روی پورت ' + PORT + ' اجرا شد (با دیتابیس PostgreSQL)'));
  })
  .catch((e) => {
    console.error('❌ خطا در آماده‌سازی دیتابیس هنگام راه‌اندازی:', e);
    process.exit(1);
  });
