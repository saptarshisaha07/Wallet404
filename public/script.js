
// ========================================
// 1. APPLICATION STATE
// ========================================

let transactions = [];
let monthlyBudget = 0;
let expenseChart = null;
let spendingTrendChart = null;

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

    updateSpendingTrend();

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

        const descriptionCell = document.createElement("td");
        const wrapper = document.createElement("div");
        wrapper.className = "transaction-description";

        const icon = document.createElement("span");
        icon.className = "category-icon";
        icon.style.setProperty("--category-color",
            categoryColors[transaction.category] || "#64748b");
        icon.appendChild(createWalletIcon(transaction.category));

        const description = document.createElement("span");
        description.textContent = transaction.description;
        wrapper.append(icon, description);
        descriptionCell.appendChild(wrapper);
        row.appendChild(descriptionCell);

        const categoryCell = document.createElement("td");
        const tag = document.createElement("span");
        tag.className = "category-tag";
        tag.textContent = transaction.category;
        tag.style.setProperty("--category-color",
            categoryColors[transaction.category] || "#94a3b8");
        categoryCell.appendChild(tag);
        row.appendChild(categoryCell);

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
            ? "#fecdd3"
            : "#ffffff";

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
        plugins: [{
            id: "centerText",
            afterDraw(chart) {
                const { ctx, chartArea } = chart;
                if (!chartArea) return;
                const x = (chartArea.left + chartArea.right) / 2;
                const y = (chartArea.top + chartArea.bottom) / 2;
                const total = monthlyExpenses.reduce(
                    (sum, t) => sum + toPaise(t.amount), 0);
                ctx.save();
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#f8fafc";
                ctx.font = "bold 19px Segoe UI";
                ctx.fillText(formatCurrency(total / 100), x, y - 7,
                    (chartArea.right - chartArea.left) * 0.52);
                ctx.fillStyle = "#94a3b8";
                ctx.font = "11px Segoe UI";
                ctx.fillText("Spent this month", x, y + 15);
                ctx.restore();
            }
        }],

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

                    borderRadius: 6,
                    spacing: 4,
                    hoverOffset: 10

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "76%",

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

        showToast(
            isEditing
                ? "Transaction updated successfully."
                : "Transaction added successfully."
        );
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

    showToast("Transaction deleted successfully.");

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
            showToast("Monthly budget updated successfully.");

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
            "Wallet404 initialized successfully."
        );

    } catch (error) {

        console.error(error);

        alert(
            "Unable to load Wallet404. " +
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
            showToast("Transaction history cleared.");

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
            `${String(calendarYear).padStart(4, "0")}-${monthNumber}`;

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

// ========================================
// V2.0 - DYNAMIC GREETING
// ========================================

function updateGreeting() {

    const now = new Date();

    const hour = now.getHours();

    let greeting;

            if (hour < 5) {
            greeting = "Still awake?";
        } else if (hour < 12) {
            greeting = "Good morning";
        } else if (hour < 17) {
            greeting = "Good afternoon";
        } else if (hour < 21) {
            greeting = "Good evening";
        } else {
            greeting = "Good night";
        }

    const greetingElement = document.getElementById("greeting");
    if (greetingElement) greetingElement.textContent = `${greeting}! 👋`;

    const dateElement = document.getElementById("currentDate");
    if (dateElement) dateElement.textContent = now.toLocaleDateString(
            "en-IN",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

}

// ========================================
// V2.0 - TOAST NOTIFICATIONS
// ========================================

function showToast(message, type = "success") {

    const container = document.getElementById("toastContainer");
    if (!container) {
        if (type === "error") alert(message);
        else console.log(message);
        return;
    }

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;

    const icon = document.createElement("span");

    icon.className = "toast-icon";

    icon.textContent =
        type === "success" ? "✓" :
        type === "error" ? "!" : "ⓘ";

    const text = document.createElement("span");

    text.className = "toast-message";

    text.textContent = message;

    const close = document.createElement("button");

    close.type = "button";

    close.className = "toast-close";

    close.textContent = "×";

    close.setAttribute(
        "aria-label",
        "Dismiss notification"
    );

    function removeToast() {

        if (toast.classList.contains("removing")) {
            return;
        }

        toast.classList.add("removing");

        setTimeout(() => {

            toast.remove();

        }, 250);

    }

    close.addEventListener("click", removeToast);

    toast.append(icon, text, close);

    container.appendChild(toast);

    setTimeout(removeToast, 4000);

}

// ========================================
// V2.0 - SVG ICON LIBRARY
// ========================================

const walletIcons = {

    dashboard: `
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
    `,

    transactions: `
        <path d="M4 7h16M16 3l4 4-4 4"/>
        <path d="M20 17H4M8 13l-4 4 4 4"/>
    `,

    budget: `
        <rect x="3" y="5" width="18" height="15" rx="3"/>
        <path d="M3 9h18M16 14h2"/>
    `,

    analytics: `
        <path d="M12 3v9h9"/>
        <path d="M21 15a9 9 0 1 1-12-12"/>
        <path d="M15 3a9 9 0 0 1 6 6h-6z"/>
    `,

    Food: `
        <path d="M4 3v7a3 3 0 0 0 6 0V3"/>
        <path d="M7 3v18M18 3v18"/>
        <path d="M18 3c-4 2-4 8 0 9"/>
    `,

    Transport: `
        <rect x="3" y="8" width="18" height="10" rx="2"/>
        <path d="M5 8l2-5h10l2 5"/>
        <path d="M6 18v3M18 18v3"/>
        <path d="M7 13h1M16 13h1"/>
    `,

    Shopping: `
        <path d="M4 7h16l-1 14H5z"/>
        <path d="M9 9V6a3 3 0 0 1 6 0v3"/>
    `,

    Education: `
        <path d="M12 6C9 3 5 3 3 4v15c4-1 7 0 9 2"/>
        <path d="M12 6c3-3 7-3 9-2v15c-4-1-7 0-9 2z"/>
    `,

    Entertainment: `
        <rect x="3" y="5" width="18" height="14" rx="3"/>
        <path d="M10 9l5 3-5 3z"/>
    `,

    Bills: `
        <path d="M5 3h14v18l-3-2-4 2-4-2-3 2z"/>
        <path d="M8 8h8M8 12h8M8 16h5"/>
    `,

    Allowance: `
        <rect x="3" y="6" width="18" height="12" rx="2"/>
        <circle cx="12" cy="12" r="3"/>
    `,

    Salary: `
        <rect x="3" y="7" width="18" height="14" rx="2"/>
        <path d="M8 7V3h8v4M3 13h18M10 13v2h4v-2"/>
    `,

    Other: `
        <rect x="4" y="4" width="16" height="16" rx="4"/>
        <path d="M8 12h8"/>
    `

};

function createWalletIcon(name) {

    const wrapper = document.createElement("span");

    // Only fixed, developer-defined SVG content is used.

    wrapper.innerHTML = `
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            ${walletIcons[name] || walletIcons.Other}
        </svg>
    `;

    return wrapper.firstElementChild;

}

// ========================================
// SIDEBAR ICONS
// ========================================

function initializeSidebarIcons() {

    const navigationIcons = [
        "dashboard",
        "transactions",
        "budget",
        "analytics"
    ];

    document.querySelectorAll(".nav-link")
        .forEach((link, index) => {

            link.prepend(
                createWalletIcon(
                    navigationIcons[index]
                )
            );

        });

}

// ========================================
// V2.0 - DAILY SPENDING TREND
// ========================================

function updateSpendingTrend() {
    const canvas = document.getElementById("spendingTrendChart");
    if (typeof Chart === "undefined" || !canvas) return;

    const now = new Date();
    const currentDay = now.getDate();
    const monthLabel = document.getElementById("trendMonth");
    if (monthLabel) {
        monthLabel.textContent = now.toLocaleDateString("en-IN", {
            month: "long", year: "numeric"
        });
    }

    // Sum expenses by day in integer paise.
    const dailyTotals = new Array(currentDay).fill(0);
    getMonthlyExpenses().forEach(transaction => {
        const day = Number(transaction.date.slice(8, 10));
        if (day >= 1 && day <= currentDay) {
            dailyTotals[day - 1] += toPaise(transaction.amount);
        }
    });
    const labels = dailyTotals.map((_, index) => index + 1);
    const values = dailyTotals.map(amount => amount / 100);

    if (spendingTrendChart) spendingTrendChart.destroy();
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    gradient.addColorStop(0, "rgba(129, 140, 248, 0.35)");
    gradient.addColorStop(1, "rgba(129, 140, 248, 0)");

    spendingTrendChart = new Chart(ctx, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Daily Expenses",
                data: values,
                borderColor: "#818cf8",
                backgroundColor: gradient,
                borderWidth: 2.5,
                fill: true,
                tension: 0.35,
                pointRadius: 3,
                pointHoverRadius: 6,
                pointBackgroundColor: "#a5b4fc",
                pointBorderColor: "#111a2b",
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { intersect: false, mode: "index" },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#172235",
                    titleColor: "#f8fafc",
                    bodyColor: "#c7d2fe",
                    padding: 12,
                    callbacks: {
                        title: items => now.toLocaleDateString("en-IN", {
                            month: "long"
                        }) + " " + items[0].label,
                        label: context => "Spent: " + formatCurrency(context.raw)
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: "#8190a7", maxTicksLimit: 10 },
                    border: { display: false }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: "rgba(148, 163, 184, 0.08)" },
                    ticks: {
                        color: "#8190a7",
                        callback: value => "₹" + Number(value).toLocaleString("en-IN")
                    },
                    border: { display: false }
                }
            }
        }
    });
}

// ========================================
// WALLET404 V2.0 INITIALIZATION
// ========================================

updateGreeting();
initializeSidebarIcons();
initializeApp();
