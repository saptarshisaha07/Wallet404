
const Database = require("better-sqlite3");
const path = require("path");


// ========================================
// 1. CONNECT TO DATABASE
// ========================================

const db = new Database(
    path.join(__dirname, "spendwise.db")
);

console.log("SQLite database connected.");


// ========================================
// 2. CREATE TRANSACTIONS TABLE
// ========================================

db.exec(`

    CREATE TABLE IF NOT EXISTS transactions (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        description TEXT NOT NULL,

        amount_paise INTEGER NOT NULL
            CHECK (amount_paise > 0),

        type TEXT NOT NULL
            CHECK (type IN ('income', 'expense')),

        category TEXT NOT NULL,

        date TEXT NOT NULL

    );

`);


// ========================================
// 3. CREATE BUDGET TABLE
// ========================================

db.exec(`

    CREATE TABLE IF NOT EXISTS budget (

        id INTEGER PRIMARY KEY
            CHECK (id = 1),

        amount_paise INTEGER NOT NULL DEFAULT 0
            CHECK (amount_paise >= 0)

    );

`);


// ========================================
// 4. INITIALIZE DEFAULT BUDGET
// ========================================

db.prepare(`

    INSERT OR IGNORE INTO budget (id, amount_paise)

    VALUES (1, 0)

`).run();


console.log("Database tables initialized.");


// ========================================
// 5. EXPORT DATABASE CONNECTION
// ========================================

module.exports = db;
