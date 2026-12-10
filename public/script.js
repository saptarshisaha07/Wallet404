
// ========================================
// 1. APPLICATION STATE
// ========================================

let transactions = [];


// ========================================
// 2. DOM ELEMENTS
// ========================================

const transactionModal =
    document.getElementById("transactionModal");

const transactionForm =
    document.getElementById("transactionForm");

const transactionList =
    document.getElementById("transactionList");

const addTransactionBtn =
    document.getElementById("addTransactionBtn");

const closeModalBtn =
    document.getElementById("closeModalBtn");

const cancelBtn =
    document.getElementById("cancelBtn");

const searchInput =
    document.getElementById("searchInput");

const typeFilter =
    document.getElementById("typeFilter");

const categoryFilter =
    document.getElementById("categoryFilter");


// ========================================
// 3. HELPER FUNCTIONS
// ========================================

// Format currency in Indian Rupees

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);

}


// Return today's date in YYYY-MM-DD format

function getTodayDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// Format transaction date for display

function formatDate(date) {

    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// ========================================
// 4. API REQUEST HELPER
// ========================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, options);

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Something went wrong."
        );

    }

    return data;

}


// ========================================
// 5. FETCH ALL TRANSACTIONS
// ========================================

async function loadTransactions() {

    transactions = await apiRequest(
        "/api/transactions"
    );

    renderTransactions();

    updateSummary();

}


// ========================================
// 6. CREATE TABLE CELL
// ========================================

function createCell(text, className = "") {

    const cell = document.createElement("td");

    cell.textContent = text;

    if (className) {

        cell.className = className;

    }

    return cell;

}


// ========================================
// 7. RENDER TRANSACTIONS
// ========================================

function renderTransactions() {

    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const selectedType = typeFilter.value;

    const selectedCategory = categoryFilter.value;


    // Filter transactions

    const filteredTransactions = transactions.filter(
        transaction => {

            const matchesSearch =
                transaction.description
                    .toLowerCase()
                    .includes(searchTerm) ||

                transaction.category
                    .toLowerCase()
                    .includes(searchTerm);


            const matchesType =
                selectedType === "all" ||
                transaction.type === selectedType;


            const matchesCategory =
                selectedCategory === "all" ||
                transaction.category === selectedCategory;


            return (
                matchesSearch &&
                matchesType &&
                matchesCategory
            );

        }
    );


    // Clear the existing table

    transactionList.replaceChildren();


    // Handle empty transactions

    if (filteredTransactions.length === 0) {

        const row = document.createElement("tr");

        row.className = "empty-state";

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No matching transactions found.";

        row.appendChild(cell);

        transactionList.appendChild(row);

        return;

    }


    // Create one row for every transaction

    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");


        // Description

        row.appendChild(
            createCell(transaction.description)
        );


        // Category

        row.appendChild(
            createCell(transaction.category)
        );


        // Date

        row.appendChild(
            createCell(formatDate(transaction.date))
        );


        // Transaction type badge

        const typeCell = document.createElement("td");

        const typeBadge = document.createElement("span");

        typeBadge.className =
            `type-badge ${transaction.type}`;

        typeBadge.textContent = transaction.type;

        typeCell.appendChild(typeBadge);

        row.appendChild(typeCell);


        // Amount

        const isIncome =
            transaction.type === "income";

        const amountText =
            (isIncome ? "+" : "−") +
            formatCurrency(transaction.amount);

        row.appendChild(
            createCell(
                amountText,
                isIncome
                    ? "amount-income"
                    : "amount-expense"
            )
        );


        // Action buttons

        const actionsCell = document.createElement("td");

        const actions = document.createElement("div");

        actions.className = "action-buttons";


        // Edit button

        const editBtn = document.createElement("button");

        editBtn.type = "button";

        editBtn.className = "edit-btn";

        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {

            openEditModal(transaction.id);

        });


        // Delete button

        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";

        deleteBtn.className = "delete-btn";

        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {

            deleteTransaction(transaction.id);

        });


        actions.appendChild(editBtn);

        actions.appendChild(deleteBtn);

        actionsCell.appendChild(actions);

        row.appendChild(actionsCell);


        // Add completed row to the table

        transactionList.appendChild(row);

    });

}


// ========================================
// 8. FINANCIAL SUMMARY
// ========================================

function updateSummary() {

    let incomePaise = 0;

    let expensePaise = 0;


    transactions.forEach(transaction => {

        const amountPaise = Math.round(
            transaction.amount * 100
        );

        if (transaction.type === "income") {

            incomePaise += amountPaise;

        } else {

            expensePaise += amountPaise;

        }

    });


    const balancePaise =
        incomePaise - expensePaise;


    document.getElementById("totalIncome")
        .textContent = formatCurrency(
            incomePaise / 100
        );


    document.getElementById("totalExpenses")
        .textContent = formatCurrency(
            expensePaise / 100
        );


    const balanceElement =
        document.getElementById("totalBalance");


    balanceElement.textContent =
        formatCurrency(balancePaise / 100);


    // Show negative balance in red

    balanceElement.style.color =
        balancePaise < 0
            ? "var(--danger)"
            : "var(--primary-light)";

}


// ========================================
// 9. OPEN ADD TRANSACTION MODAL
// ========================================

function openAddModal() {

    transactionForm.reset();

    document.getElementById("transactionId")
        .value = "";

    document.getElementById("modalTitle")
        .textContent = "Add Transaction";

    document.getElementById("transactionDate")
        .value = getTodayDate();

    transactionModal.showModal();

}


addTransactionBtn.addEventListener(
    "click",
    openAddModal
);


// ========================================
// 10. OPEN EDIT TRANSACTION MODAL
// ========================================

function openEditModal(id) {

    const transaction = transactions.find(
        item => item.id === id
    );


    if (!transaction) {

        alert("Transaction not found.");

        return;

    }


    transactionForm.reset();


    document.getElementById("transactionId")
        .value = transaction.id;

    document.getElementById("modalTitle")
        .textContent = "Edit Transaction";

    document.getElementById("description")
        .value = transaction.description;

    document.getElementById("amount")
        .value = transaction.amount;

    document.getElementById("transactionType")
        .value = transaction.type;

    document.getElementById("category")
        .value = transaction.category;

    document.getElementById("transactionDate")
        .value = transaction.date;


    transactionModal.showModal();

}


// ========================================
// 11. CLOSE TRANSACTION MODAL
// ========================================

closeModalBtn.addEventListener("click", () => {

    transactionModal.close();

});


cancelBtn.addEventListener("click", () => {

    transactionModal.close();

});


// ========================================
// 12. CREATE OR UPDATE TRANSACTION
// ========================================

transactionForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const id = document.getElementById(
            "transactionId"
        ).value;


        // Collect form data

        const transactionData = {

            description: document.getElementById(
                "description"
            ).value.trim(),

            amount: Number(
                document.getElementById("amount").value
            ),

            type: document.getElementById(
                "transactionType"
            ).value,

            category: document.getElementById(
                "category"
            ).value,

            date: document.getElementById(
                "transactionDate"
            ).value

        };


        // Determine whether to create or update

        const isEditing = id !== "";

        const url = isEditing
            ? `/api/transactions/${id}`
            : "/api/transactions";

        const method = isEditing
            ? "PUT"
            : "POST";


        const submitBtn =
            transactionForm.querySelector(
                'button[type="submit"]'
            );

        submitBtn.disabled = true;


        // Save transaction to backend

        try {

            await apiRequest(url, {

                method: method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(transactionData)

            });

        } catch (error) {

            console.error(error);

            alert(
                "Unable to confirm save: " +
                error.message
            );

            submitBtn.disabled = false;

            return;

        }


        // Close form after successful save

        transactionModal.close();

        transactionForm.reset();


        // Retrieve fresh data

        try {

            await loadTransactions();

        } catch (error) {

            console.error(error);

            alert(
                "Transaction saved, but the dashboard " +
                "could not refresh. Reload the page."
            );

        } finally {

            submitBtn.disabled = false;

        }

    }
);


// ========================================
// 13. DELETE TRANSACTION
// ========================================

async function deleteTransaction(id) {

    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) return;


    const confirmed = confirm(
        `Delete "${transaction.description}"?`
    );


    if (!confirmed) return;


    try {

        await apiRequest(
            `/api/transactions/${id}`,
            {
                method: "DELETE"
            }
        );

    } catch (error) {

        console.error(error);

        alert(
            "Unable to confirm deletion: " +
            error.message
        );

        return;

    }


    try {

        await loadTransactions();

    } catch (error) {

        console.error(error);

        alert(
            "Transaction deleted, but the dashboard " +
            "could not refresh. Reload the page."
        );

    }

}


// ========================================
// 14. SEARCH AND FILTER EVENTS
// ========================================

searchInput.addEventListener(
    "input",
    renderTransactions
);

typeFilter.addEventListener(
    "change",
    renderTransactions
);

categoryFilter.addEventListener(
    "change",
    renderTransactions
);


// ========================================
// 15. BUDGET MODAL
// Full integration in Lesson 7
// ========================================

const budgetModal =
    document.getElementById("budgetModal");

const editBudgetBtn =
    document.getElementById("editBudgetBtn");

const cancelBudgetBtn =
    document.getElementById("cancelBudgetBtn");

const budgetForm =
    document.getElementById("budgetForm");


editBudgetBtn.addEventListener("click", () => {

    budgetModal.showModal();

});


cancelBudgetBtn.addEventListener("click", () => {

    budgetModal.close();

});


budgetForm.addEventListener("submit", event => {

    event.preventDefault();

    alert(
        "Budget integration is coming in Lesson 7."
    );

});


// ========================================
// 16. SIDEBAR NAVIGATION
// ========================================

const navLinks =
    document.querySelectorAll(".nav-link");


navLinks.forEach(link => {

    link.addEventListener("click", () => {

        navLinks.forEach(item => {

            item.classList.remove("active");

        });

        link.classList.add("active");

    });

});


// ========================================
// 17. INITIALIZE APPLICATION
// ========================================

async function initializeApp() {

    try {

        await loadTransactions();

        console.log(
            "SpendWise initialized successfully."
        );

    } catch (error) {

        console.error(error);

        alert(
            "Unable to load transactions. " +
            "Make sure the server is running."
        );

    }

}


initializeApp();
