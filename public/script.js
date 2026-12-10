
const testBtn = document.getElementById("testBtn");
const statusText = document.getElementById("status");

testBtn.addEventListener("click", async () => {
    try {
        const response = await fetch("/api/health");
        const data = await response.json();

        statusText.textContent = data.message;
    } catch (error) {
        statusText.textContent = "Connection failed!";
        console.error(error);
    }
});
