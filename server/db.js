const initSqlJs = require('sql.js');
const fs = require('fs');
const config = require('./config');

let db = null;

// Wrapper providing better-sqlite3-like API over sql.js
class DBWrapper {
  constructor(sqlDb) {
    this.db = sqlDb;
  }

  prepare(sql) {
    const self = this;
    return {
      run(...params) {
        self.db.run(sql, params);
        save();
        return { lastInsertRowid: self.db.exec('SELECT last_insert_rowid()')[0].values[0][0] };
      },
      get(...params) {
        const rows = this.all(...params);
        return rows.length > 0 ? rows[0] : undefined;
      },
      all(...params) {
        let idx = 0;
        const fullSql = sql.replace(/\?/g, () => {
          const val = params[idx++];
          if (val === undefined || val === null) return 'NULL';
          if (typeof val === 'number') return val;
          return "'" + String(val).replace(/'/g, "''") + "'";
        });
        try {
          const result = self.db.exec(fullSql);
          if (!result.length) return [];
          const { columns, values } = result[0];
          return values.map((row) => {
            const obj = {};
            columns.forEach((col, i) => { obj[col] = row[i]; });
            return obj;
          });
        } catch (e) {
          return [];
        }
      },
    };
  }

  exec(sql) {
    this.db.run(sql);
  }
}

async function init() {
  const SQL = await initSqlJs();

  let dbData = null;
  if (fs.existsSync(config.DB_PATH)) {
    dbData = fs.readFileSync(config.DB_PATH);
  }

  const sqlDb = new SQL.Database(dbData);
  db = new DBWrapper(sqlDb);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      nickname TEXT NOT NULL,
      ip_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      performer TEXT NOT NULL DEFAULT '',
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      program_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(user_id, program_id),
      FOREIGN KEY(program_id) REFERENCES programs(id)
    );
  `);

  save();
}

function save() {
  if (!db) return;
  const data = db.db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(config.DB_PATH, buffer);
}

function getDb() { return db; }
module.exports = { getDb, init };
