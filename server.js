
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;


// ========================================
// 1. MIDDLEWARE
// ========================================

app.use(express.json());

app.use(express.static(
    path.join(__dirname, "public")
));


// ========================================
// 2. TEMPORARY DATA STORAGE
// ========================================

let transactions = [];
let nextId = 1;

let budget = {
    amount: 0
};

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
// 3. VALIDATION FUNCTIONS
// ========================================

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


    // Validate description

    if (
        typeof description !== "string" ||
        description.trim().length === 0 ||
        description.trim().length > 100
    ) {
        return "Description must contain 1-100 characters.";
    }


    // Validate amount

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 1000000000 ||
        Math.abs(amount * 100 -
            Math.round(amount * 100)) > 0.00001
    ) {
        return "Enter a valid positive amount with up to 2 decimal places.";
    }


    // Validate transaction type

    if (type !== "income" && type !== "expense") {
        return "Transaction type must be income or expense.";
    }


    // Validate category

    if (!validCategories.includes(category)) {
        return "Invalid transaction category.";
    }


    // Validate date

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
        message: "SpendWise server is running!"
    });

});


// ========================================
// 5. GET ALL TRANSACTIONS
// ========================================

app.get("/api/transactions", (req, res) => {

    res.json(transactions);

});


// ========================================
// 6. GET SINGLE TRANSACTION
// ========================================

app.get("/api/transactions/:id", (req, res) => {

    const id = Number(req.params.id);

    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) {

        return res.status(404).json({
            error: "Transaction not found."
        });

    }

    res.json(transaction);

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

    const newTransaction = {

        id: nextId++,

        description: req.body.description.trim(),

        amount: req.body.amount,

        type: req.body.type,

        category: req.body.category,

        date: req.body.date

    };

    transactions.push(newTransaction);

    res.status(201).json(newTransaction);

});


// ========================================
// 8. UPDATE TRANSACTION
// ========================================

app.put("/api/transactions/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = transactions.findIndex(
        item => item.id === id
    );

    if (index === -1) {

        return res.status(404).json({
            error: "Transaction not found."
        });

    }

    const error = validateTransaction(req.body);

    if (error) {

        return res.status(400).json({
            error: error
        });

    }

    const updatedTransaction = {

        id: id,

        description: req.body.description.trim(),

        amount: req.body.amount,

        type: req.body.type,

        category: req.body.category,

        date: req.body.date

    };

    transactions[index] = updatedTransaction;

    res.json(updatedTransaction);

});


// ========================================
// 9. DELETE TRANSACTION
// ========================================

app.delete("/api/transactions/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = transactions.findIndex(
        item => item.id === id
    );

    if (index === -1) {

        return res.status(404).json({
            error: "Transaction not found."
        });

    }

    transactions.splice(index, 1);

    res.json({
        message: "Transaction deleted successfully."
    });

});


// ========================================
// 10. GET MONTHLY BUDGET
// ========================================

app.get("/api/budget", (req, res) => {

    res.json(budget);

});


// ========================================
// 11. UPDATE MONTHLY BUDGET
// ========================================

app.put("/api/budget", (req, res) => {

    const amount = req.body?.amount;

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount < 1 ||
        amount > 1000000000 ||
        Math.abs(amount * 100 -
            Math.round(amount * 100)) > 0.00001
    ) {

        return res.status(400).json({
            error: "Enter a valid budget of at least ₹1."
        });

    }

    budget.amount = amount;

    res.json(budget);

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
// 13. ERROR HANDLING MIDDLEWARE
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

app.listen(PORT, () => {

    console.log(
        `SpendWise running at http://localhost:${PORT}`
    );

});
