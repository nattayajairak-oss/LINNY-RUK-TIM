// Shared content storage. Local development uses SQLite; hosted projects can use Postgres.
const path = require('node:path');
async function createStore({ connectionString = process.env.DATABASE_URL, sqlitePath = path.join(__dirname, 'linny.sqlite3') } = {}) {
 if (connectionString) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString });
  await pool.query(`
   CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY, payload TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS hearts (id INTEGER PRIMARY KEY, total INTEGER NOT NULL);
  `);
  return {
   async getContent() { const r=await pool.query('SELECT payload FROM content WHERE id=1'); return r.rows[0]?JSON.parse(r.rows[0].payload):{}; },
   async saveContent(value) { await pool.query('INSERT INTO content (id,payload) VALUES (1,$1) ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload',[JSON.stringify(value)]); },
   async getHearts() { const r=await pool.query('SELECT total FROM hearts WHERE id=1'); return r.rows[0]?.total||0; },
   async addHeart() { const r=await pool.query('INSERT INTO hearts (id,total) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET total=hearts.total+1 RETURNING total'); return r.rows[0].total; },
   async close() { await pool.end(); }
  };
 }
 const { DatabaseSync } = require('node:sqlite');
 const db = new DatabaseSync(sqlitePath);
 db.exec(`
  CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY, payload TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS hearts (id INTEGER PRIMARY KEY, total INTEGER NOT NULL);
 `);
 return {
  async getContent() { const r=db.prepare('SELECT payload FROM content WHERE id=1').get(); return r?JSON.parse(r.payload):{}; },
  async saveContent(value) { db.prepare('INSERT OR REPLACE INTO content (id,payload) VALUES (1,?)').run(JSON.stringify(value)); },
  async getHearts() { return db.prepare('SELECT total FROM hearts WHERE id=1').get()?.total||0; },
  async addHeart() { db.exec('INSERT INTO hearts (id,total) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET total=total+1'); return db.prepare('SELECT total FROM hearts WHERE id=1').get().total; },
  async close() { db.close(); }
 };
}
module.exports={createStore};
