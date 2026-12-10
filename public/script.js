
// ========================================
// 1. APPLICATION STATE
// ========================================

let transactions = [];
let monthlyBudget = 0;
let expenseChart = null;

let selectedMonth = "";

let calendarYear = new Date().getFullYear();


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

const budgetModal =
    document.getElementById("budgetModal");

const budgetForm =
    document.getElementById("budgetForm");

const editBudgetBtn =
    document.getElementById("editBudgetBtn");

const cancelBudgetBtn =
    document.getElementById("cancelBudgetBtn");


// ========================================
// 3. HELPER FUNCTIONS
// ========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);

}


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


function formatDate(date) {

    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


function toPaise(amount) {

    return Math.round(amount * 100);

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
// 5. FETCH TRANSACTIONS AND BUDGET
// ========================================

async function loadTransactions() {

    transactions = await apiRequest(
        "/api/transactions"
    );

    refreshDashboard();

}


async function loadBudget() {

    const data = await apiRequest(
        "/api/budget"
    );

    monthlyBudget = data.amount;

    updateBudget();

}


// ========================================
// 6. REFRESH DASHBOARD
// ========================================

function refreshDashboard() {

    renderTransactions();

    updateSummary();

    updateChart();

    updateBudget();

}


// ========================================
// 7. CREATE TABLE CELL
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
// 8. RENDER TRANSACTIONS
// ========================================

function renderTransactions() {

    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const selectedType = typeFilter.value;

    const selectedCategory = categoryFilter.value;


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

            const matchesMonth =
            selectedMonth === "" ||
            transaction.date.slice(0, 7) === selectedMonth;

            return (
                    matchesSearch &&
                    matchesType &&
                    matchesCategory &&
                    matchesMonth
                );

        }
    );

    document.getElementById("transactionCount")
    .textContent =
        `Showing ${filteredTransactions.length} of ` +
        `${transactions.length} transactions`;

    transactionList.replaceChildren();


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


    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");


        // Description, category and date

        row.appendChild(
            createCell(transaction.description)
        );

        row.appendChild(
            createCell(transaction.category)
        );

        row.appendChild(
            createCell(formatDate(transaction.date))
        );


        // Transaction type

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

        const actionsCell =
            document.createElement("td");

        const actions =
            document.createElement("div");

        actions.className = "action-buttons";


        const editBtn =
            document.createElement("button");

        editBtn.type = "button";

        editBtn.className = "edit-btn";

        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {

            openEditModal(transaction.id);

        });


        const deleteBtn =
            document.createElement("button");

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

        transactionList.appendChild(row);

    });

}


// ========================================
// 9. FINANCIAL SUMMARY
// ========================================

function updateSummary() {

    let incomePaise = 0;

    let expensePaise = 0;


    transactions.forEach(transaction => {

        const amountPaise =
            toPaise(transaction.amount);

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

    balanceElement.style.color =
        balancePaise < 0
            ? "var(--danger)"
            : "var(--primary-light)";

}


// ========================================
// 10. GET CURRENT MONTH'S EXPENSES
// ========================================

function getMonthlyExpenses() {

    const currentMonth =
        getTodayDate().slice(0, 7);


    return transactions.filter(transaction => {

        return (
            transaction.type === "expense" &&
            transaction.date.slice(0, 7) === currentMonth
        );

    });

}


// ========================================
// 11. SPENDING ANALYTICS
// ========================================

const categoryColors = {

    Food: "#818cf8",

    Transport: "#38bdf8",

    Shopping: "#f472b6",

    Education: "#34d399",

    Entertainment: "#a78bfa",

    Bills: "#fbbf24",

    Allowance: "#2dd4bf",

    Salary: "#60a5fa",

    Other: "#94a3b8"

};


function updateChart() {

    // Prevent a missing chart library from
    // breaking the rest of the application

    if (typeof Chart === "undefined") {

        console.warn("Chart.js could not be loaded.");

        return;

    }


    const monthlyExpenses =
        getMonthlyExpenses();


    const categoryTotals = {};


    // Calculate the total for each category

    monthlyExpenses.forEach(transaction => {

        const category = transaction.category;

        if (!categoryTotals[category]) {

            categoryTotals[category] = 0;

        }

        categoryTotals[category] +=
            toPaise(transaction.amount);

    });


    // Convert object keys into chart labels

    const labels = Object.keys(categoryTotals);


    // Convert paise back to rupees

    const values = labels.map(category => {

        return categoryTotals[category] / 100;

    });


    const colors = labels.map(category => {

        return categoryColors[category] ||
            "#94a3b8";

    });


    const hasExpenses = labels.length > 0;


    // Destroy the previous chart

    if (expenseChart) {

        expenseChart.destroy();

    }


    const canvas =
        document.getElementById("expenseChart");


    // Create a new doughnut chart

    expenseChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: hasExpenses
                ? labels
                : ["No expenses this month"],

            datasets: [

                {

                    data: hasExpenses
                        ? values
                        : [1],

                    backgroundColor: hasExpenses
                        ? colors
                        : ["#334155"],

                    borderWidth: 0,

                    hoverOffset: 6

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "70%",

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        color: "#cbd5e1",

                        padding: 16,

                        usePointStyle: true,

                        font: {
                            size: 11
                        }

                    }

                },

                tooltip: {

                    enabled: hasExpenses,

                    callbacks: {

                        label: function(context) {

                            const amount =
                                Number(context.raw);

                            const total =
                                values.reduce(
                                    (sum, value) =>
                                        sum + value,
                                    0
                                );

                            const percentage =
                                total > 0
                                    ? (amount / total * 100)
                                        .toFixed(1)
                                    : 0;

                            return (
                                context.label +
                                ": " +
                                formatCurrency(amount) +
                                ` (${percentage}%)`
                            );

                        }

                    }

                }

            }

        }

    });

}


// ========================================
// 12. MONTHLY BUDGET CALCULATIONS
// ========================================

function updateBudget() {

    const monthlyExpenses =
        getMonthlyExpenses();


    const spentPaise = monthlyExpenses.reduce(

        (sum, transaction) => {

            return sum + toPaise(transaction.amount);

        },

        0

    );


    const budgetPaise =
        toPaise(monthlyBudget);


    const remainingPaise =
        budgetPaise - spentPaise;


    const budgetSpentElement =
        document.getElementById("budgetSpent");

    const budgetLimitElement =
        document.getElementById("budgetLimit");

    const budgetProgress =
        document.getElementById("budgetProgress");

    const budgetPercentage =
        document.getElementById("budgetPercentage");

    const remainingBudget =
        document.getElementById("remainingBudget");


    // Update displayed spending

    budgetSpentElement.textContent =
        formatCurrency(spentPaise / 100);

    budgetLimitElement.textContent =
        formatCurrency(monthlyBudget);


    // Reset previous warning styles

    budgetProgress.classList.remove(
        "warning",
        "danger"
    );

    remainingBudget.classList.remove(
        "negative"
    );


    // Handle an unset budget

    if (budgetPaise === 0) {

        budgetProgress.style.width = "0%";

        budgetPercentage.textContent =
            "Set a monthly budget to track your spending.";

        remainingBudget.textContent = "—";

        return;

    }


    // Calculate budget utilization

    const percentage =
        (spentPaise / budgetPaise) * 100;


    // Prevent the progress bar from overflowing

    const progressWidth =
        Math.min(percentage, 100);


    budgetProgress.style.width =
        `${progressWidth}%`;


    remainingBudget.textContent =
        formatCurrency(remainingPaise / 100);


    // Budget warning states

    if (spentPaise > budgetPaise) {

        budgetProgress.classList.add("danger");

        remainingBudget.classList.add("negative");

        budgetPercentage.textContent =
            `${percentage.toFixed(1)}% used — ` +
            `Over budget by ${formatCurrency(
                -remainingPaise / 100
            )}!`;

    } else if (spentPaise === budgetPaise) {

        budgetProgress.classList.add("danger");

        budgetPercentage.textContent =
            "100% used — Budget limit reached.";

    } else if (percentage >= 80) {

        budgetProgress.classList.add("warning");

        budgetPercentage.textContent =
            `${percentage.toFixed(1)}% used — ` +
            "Approaching your budget limit.";

    } else {

        budgetPercentage.textContent =
            `${percentage.toFixed(1)}% of budget used`;

    }

}


// ========================================
// 13. OPEN ADD TRANSACTION MODAL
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
// 14. OPEN EDIT TRANSACTION MODAL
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
// 15. CLOSE TRANSACTION MODAL
// ========================================

closeModalBtn.addEventListener("click", () => {

    transactionModal.close();

});


cancelBtn.addEventListener("click", () => {

    transactionModal.close();

});


// ========================================
// 16. CREATE OR UPDATE TRANSACTION
// ========================================

transactionForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const id = document.getElementById(
            "transactionId"
        ).value;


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


        transactionModal.close();

        transactionForm.reset();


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
// 17. DELETE TRANSACTION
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
// 18. SEARCH AND FILTER EVENTS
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
// 19. BUDGET MODAL
// ========================================

editBudgetBtn.addEventListener("click", () => {

    budgetForm.reset();

    document.getElementById("budgetAmount")
        .value = monthlyBudget > 0
            ? monthlyBudget
            : "";

    budgetModal.showModal();

});


cancelBudgetBtn.addEventListener("click", () => {

    budgetModal.close();

});


// ========================================
// 20. SAVE MONTHLY BUDGET
// ========================================

budgetForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const amount = Number(

            document.getElementById(
                "budgetAmount"
            ).value

        );


        const submitBtn =
            budgetForm.querySelector(
                'button[type="submit"]'
            );

        submitBtn.disabled = true;


        try {

            const data = await apiRequest(
                "/api/budget",
                {

                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        amount: amount
                    })

                }
            );


            monthlyBudget = data.amount;

            updateBudget();

            budgetModal.close();


        } catch (error) {

            console.error(error);

            alert(
                "Unable to save budget: " +
                error.message
            );

        } finally {

            submitBtn.disabled = false;

        }

    }
);


// ========================================
// 21. SIDEBAR NAVIGATION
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
// 22. INITIALIZE APPLICATION
// ========================================

async function initializeApp() {

    try {

        const [transactionData, budgetData] =
            await Promise.all([

                apiRequest("/api/transactions"),

                apiRequest("/api/budget")

            ]);


        transactions = transactionData;

        monthlyBudget = budgetData.amount;


        refreshDashboard();


        console.log(
            "SpendWise initialized successfully."
        );

    } catch (error) {

        console.error(error);

        alert(
            "Unable to load SpendWise. " +
            "Make sure the server is running."
        );

    }

}




// ========================================
// CLEAR TRANSACTION HISTORY
// ========================================

const clearHistoryBtn =
    document.getElementById("clearHistoryBtn");

const clearHistoryModal =
    document.getElementById("clearHistoryModal");

const cancelClearHistoryBtn =
    document.getElementById("cancelClearHistoryBtn");

const confirmClearHistoryBtn =
    document.getElementById("confirmClearHistoryBtn");


// Open confirmation modal

clearHistoryBtn.addEventListener("click", () => {

    if (transactions.length === 0) {

        alert("There are no transactions to delete.");

        return;

    }

    document.getElementById("clearHistoryCount")
        .textContent =
            `${transactions.length} transaction(s) will be deleted.`;

    clearHistoryModal.showModal();

});


// Cancel deletion

cancelClearHistoryBtn.addEventListener(
    "click",
    () => {

        clearHistoryModal.close();

    }
);


// Confirm deletion

confirmClearHistoryBtn.addEventListener(
    "click",
    async () => {

        confirmClearHistoryBtn.disabled = true;

        cancelClearHistoryBtn.disabled = true;

        try {

            const result = await apiRequest(
                "/api/transactions",
                {
                    method: "DELETE"
                }
            );

            console.log(result.message);

            console.log(
                "Deleted records:",
                result.deletedCount
            );

            transactions = [];

            clearHistoryModal.close();

        } catch (error) {

            console.error(error);

            alert(
                "Unable to confirm deletion: " +
                error.message
            );

            return;

        } finally {

            confirmClearHistoryBtn.disabled = false;

            cancelClearHistoryBtn.disabled = false;

        }

        try {

            await loadTransactions();

        } catch (error) {

            refreshDashboard();

            console.error(error);

            alert(
                "History cleared, but the server " +
                "could not be refreshed."
            );

        }

    }
);

// ========================================
// MONTH-WISE CALENDAR FILTER
// ========================================

const calendarBtn =
    document.getElementById("calendarBtn");

const calendarPicker =
    document.getElementById("calendarPicker");

const calendarMonths =
    document.getElementById("calendarMonths");

const calendarYearElement =
    document.getElementById("calendarYear");

const selectedMonthLabel =
    document.getElementById("selectedMonthLabel");

const previousYearBtn =
    document.getElementById("previousYearBtn");

const nextYearBtn =
    document.getElementById("nextYearBtn");

const showAllMonthsBtn =
    document.getElementById("showAllMonthsBtn");


const monthNames = [

    "Jan", "Feb", "Mar",

    "Apr", "May", "Jun",

    "Jul", "Aug", "Sep",

    "Oct", "Nov", "Dec"

];


// ========================================
// OPEN OR CLOSE CALENDAR
// ========================================

function setCalendarOpen(isOpen) {

    calendarPicker.hidden = !isOpen;

    calendarBtn.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

}


calendarBtn.addEventListener("click", () => {

    if (!calendarPicker.hidden) {

        setCalendarOpen(false);

        return;

    }

    calendarYear = selectedMonth
        ? Number(selectedMonth.slice(0, 4))
        : new Date().getFullYear();

    renderCalendar();

    setCalendarOpen(true);

});


// ========================================
// RENDER MONTH BUTTONS
// ========================================

function renderCalendar() {

    calendarYearElement.textContent =
        calendarYear;

    calendarMonths.replaceChildren();


    monthNames.forEach((month, index) => {

        const button =
            document.createElement("button");

        button.type = "button";

        button.className = "month-btn";

        button.textContent = month;


        const monthNumber = String(
            index + 1
        ).padStart(2, "0");


        const monthValue =
            `${calendarYear}-${monthNumber}`;


        // Highlight the selected month

        if (monthValue === selectedMonth) {

            button.classList.add("selected");

        }


        // Highlight the current month

        if (
            monthValue ===
            getTodayDate().slice(0, 7)
        ) {

            button.classList.add("current-month");

        }


        // Select a month

        button.addEventListener("click", () => {

            selectedMonth = monthValue;

            selectedMonthLabel.textContent =
                `${month} ${calendarYear}`;

            setCalendarOpen(false);

            renderTransactions();

        });


        calendarMonths.appendChild(button);

    });

}


// ========================================
// YEAR NAVIGATION
// ========================================

previousYearBtn.addEventListener(
    "click",
    () => {

        if (calendarYear > 1) {

            calendarYear--;

            renderCalendar();

        }

    }
);


nextYearBtn.addEventListener(
    "click",
    () => {

        if (calendarYear < 9999) {

            calendarYear++;

            renderCalendar();

        }

    }
);


// ========================================
// RESET MONTH FILTER
// ========================================

showAllMonthsBtn.addEventListener(
    "click",
    () => {

        selectedMonth = "";

        selectedMonthLabel.textContent =
            "All months";

        setCalendarOpen(false);

        renderTransactions();

    }
);


// ========================================
// CLOSE CALENDAR WHEN CLICKING OUTSIDE
// ========================================

document.addEventListener("click", event => {

    if (
        !calendarPicker.hidden &&

        !calendarPicker.contains(event.target) &&

        !calendarBtn.contains(event.target)
    ) {

        setCalendarOpen(false);

    }

});


document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        !calendarPicker.hidden
    ) {

        setCalendarOpen(false);

        calendarBtn.focus();

    }

});
initializeApp();