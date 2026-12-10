
// ================= TRANSACTION MODAL =================

const transactionModal = document.getElementById("transactionModal");

const addTransactionBtn = document.getElementById("addTransactionBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const transactionForm = document.getElementById("transactionForm");


// Return today's date in local YYYY-MM-DD format

function getTodayDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Open transaction modal

addTransactionBtn.addEventListener("click", () => {

    transactionForm.reset();

    document.getElementById("transactionId").value = "";

    document.getElementById("modalTitle").textContent = "Add Transaction";

    document.getElementById("transactionDate").value = getTodayDate();

    transactionModal.showModal();

});


// Close transaction modal

closeModalBtn.addEventListener("click", () => {
    transactionModal.close();
});

cancelBtn.addEventListener("click", () => {
    transactionModal.close();
});


// Temporary form submission

transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    console.log("Transaction form submitted!");

    alert("Database integration is coming in a later lesson.");

});


// ================= BUDGET MODAL =================

const budgetModal = document.getElementById("budgetModal");

const editBudgetBtn = document.getElementById("editBudgetBtn");
const cancelBudgetBtn = document.getElementById("cancelBudgetBtn");

const budgetForm = document.getElementById("budgetForm");


editBudgetBtn.addEventListener("click", () => {
    budgetModal.showModal();
});


cancelBudgetBtn.addEventListener("click", () => {
    budgetModal.close();
});


budgetForm.addEventListener("submit", (event) => {

    event.preventDefault();

    alert("Budget saving will be implemented later.");

});
// ================= SIDEBAR NAVIGATION =================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});