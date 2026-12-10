
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Allow the server to read JSON data
app.use(express.json());

// Serve frontend files from the public folder
app.use(express.static(path.join(__dirname, "public")));

// Test API endpoint
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "SpendWise server is running!"
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`SpendWise running at http://localhost:${PORT}`);
});
