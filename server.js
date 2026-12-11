
const express = require("express");
const path = require("path");

const db = require("./database");

const app = express();
const PORT = 3000;


// ========================================
// 1. MIDDLEWARE
// ========================================

app.use(express.json());

app.use(express.static(
    path.join(__dirname, "public")
));
app.use("/vendor/chartjs", express.static(
    path.join(__dirname, "node_modules", "chart.js", "dist")
));

// ========================================
// 2. CONFIGURATION
// ========================================

const validCategories = [
    "Food",
    "Transport",
    "Shopping",
    "Education",
    "Entertainment",
    "Bills",
    "Allowance",
    "Salary",
    "Other"
];


// ========================================
// 3. HELPER FUNCTIONS
// ========================================

function toPaise(amount) {
    return Math.round(amount * 100);
}


function toRupees(amountPaise) {
    return amountPaise / 100;
}


function formatTransaction(row) {

    return {
        id: row.id,
        description: row.description,
        amount: toRupees(row.amount_paise),
        type: row.type,
        category: row.category,
        date: row.date
    };

}


function isValidDate(date) {

    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsed = new Date(date + "T00:00:00Z");

    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date
    );

}


function isValidAmount(amount, minimum = 0.01) {

    return (
        typeof amount === "number" &&
        Number.isFinite(amount) &&
        amount >= minimum &&
        amount <= 1000000000 &&
        Math.abs(amount * 100 -
            Math.round(amount * 100)) <= 0.00001
    );

}


function validateTransaction(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return "Transaction data is required.";
    }

    const {
        description,
        amount,
        type,
        category,
        date
    } = data;


    if (
        typeof description !== "string" ||
        description.trim().length === 0 ||
        description.trim().length > 100
    ) {
        return "Description must contain 1-100 characters.";
    }


    if (!isValidAmount(amount)) {
        return "Enter a valid positive amount with up to 2 decimal places.";
    }


    if (type !== "income" && type !== "expense") {
        return "Transaction type must be income or expense.";
    }


    if (!validCategories.includes(category)) {
        return "Invalid transaction category.";
    }


    if (!isValidDate(date)) {
        return "A valid date is required.";
    }


    return null;

}


// ========================================
// 4. HEALTH CHECK
// ========================================

app.get("/api/health", (req, res) => {

    res.json({
        status: "success",
        message: "Wallet404 server is running!"
    });

});


// ========================================
// 5. GET ALL TRANSACTIONS
// ========================================

app.get("/api/transactions", (req, res) => {

    const rows = db.prepare(`

        SELECT * FROM transactions

        ORDER BY date DESC, id DESC

    `).all();


    const transactions = rows.map(formatTransaction);

    res.json(transactions);

});


// ========================================
// 6. GET SINGLE TRANSACTION
// ========================================

app.get("/api/transactions/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {

        return res.status(400).json({
            error: "Invalid transaction ID."
        });

    }


    const row = db.prepare(`

        SELECT * FROM transactions

        WHERE id = ?

    `).get(id);


    if (!row) {

        return res.status(404).json({
            error: "Transaction not found."
        });

    }


    res.json(formatTransaction(row));

});


// ========================================
// 7. CREATE TRANSACTION
// ========================================

app.post("/api/transactions", (req, res) => {

    const error = validateTransaction(req.body);

    if (error) {

        return res.status(400).json({
            error: error
        });

    }


    const {
        description,
        amount,
        type,
        category,
        date
    } = req.body;


    const result = db.prepare(`

        INSERT INTO transactions (
            description,
            amount_paise,
            type,
            category,
            date
        )

        VALUES (?, ?, ?, ?, ?)

    `).run(
        description.trim(),
        toPaise(amount),
        type,
        category,
        date
    );


    const newTransaction = db.prepare(`

        SELECT * FROM transactions

        WHERE id = ?

    `).get(result.lastInsertRowid);


    res.status(201).json(
        formatTransaction(newTransaction)
    );

});


// ========================================
// 8. UPDATE TRANSACTION
// ========================================

app.put("/api/transactions/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {

        return res.status(400).json({
            error: "Invalid transaction ID."
        });

    }


    const error = validateTransaction(req.body);

    if (error) {

        return res.status(400).json({
            error: error
        });

    }


    const {
        description,
        amount,
        type,
        category,
        date
    } = req.body;


    const result = db.prepare(`

        UPDATE transactions

        SET
            description = ?,
            amount_paise = ?,
            type = ?,
            category = ?,
            date = ?

        WHERE id = ?

    `).run(
        description.trim(),
        toPaise(amount),
        type,
        category,
        date,
        id
    );


    if (result.changes === 0) {

        return res.status(404).json({
            error: "Transaction not found."
        });

    }


    const updatedTransaction = db.prepare(`

        SELECT * FROM transactions

        WHERE id = ?

    `).get(id);


    res.json(
        formatTransaction(updatedTransaction)
    );

});


// ========================================
// 9. DELETE TRANSACTION
// ========================================

app.delete("/api/transactions/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {

        return res.status(400).json({
            error: "Invalid transaction ID."
        });

    }


    const result = db.prepare(`

        DELETE FROM transactions

        WHERE id = ?

    `).run(id);


    if (result.changes === 0) {

        return res.status(404).json({
            error: "Transaction not found."
        });

    }


    res.json({
        message: "Transaction deleted successfully."
    });

});
// ========================================
// DELETE ALL TRANSACTIONS
// ========================================

app.delete("/api/transactions", (req, res) => {

    const result = db.prepare(`
        DELETE FROM transactions
    `).run();

    res.json({
        message: "Transaction history cleared successfully.",
        deletedCount: result.changes
    });

});

// ========================================
// 10. GET MONTHLY BUDGET
// ========================================

app.get("/api/budget", (req, res) => {

    const row = db.prepare(`

        SELECT amount_paise FROM budget

        WHERE id = 1

    `).get();


    res.json({
        amount: toRupees(row.amount_paise)
    });

});


// ========================================
// 11. UPDATE MONTHLY BUDGET
// ========================================

app.put("/api/budget", (req, res) => {

    const amount = req.body?.amount;

    if (!isValidAmount(amount, 1)) {

        return res.status(400).json({
            error: "Enter a valid budget of at least ₹1."
        });

    }


    db.prepare(`

        UPDATE budget

        SET amount_paise = ?

        WHERE id = 1

    `).run(toPaise(amount));


    res.json({
        amount: toRupees(toPaise(amount))
    });

});


// ========================================
// 12. UNKNOWN API ROUTES
// ========================================

app.use("/api", (req, res) => {

    res.status(404).json({
        error: "API endpoint not found."
    });

});


// ========================================
// 13. ERROR HANDLING
// ========================================

app.use((err, req, res, next) => {

    if (err.type === "entity.parse.failed") {

        return res.status(400).json({
            error: "Invalid JSON data."
        });

    }

    console.error(err);

    res.status(500).json({
        error: "Internal server error."
    });

});


// ========================================
// 14. START SERVER
// ========================================

app.listen(PORT, "127.0.0.1", () => {

    console.log(
        `Wallet404 running at http://localhost:${PORT}`
    );

});
