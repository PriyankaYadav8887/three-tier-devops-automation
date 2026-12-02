const express = require("express");
const mysql = require("mysql2/promise");

const app = express();

app.use(express.json());

// Database connection configuration


const db = mysql.createPool({
    host: process.env.DB_HOST || "db",
    user: process.env.DB_USER || "appuser",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "taskmanager",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    // Allow MySQL RSA public key retrieval
    allowPublicKeyRetrieval: true
});


// Health check API

app.get("/health", async (req, res) => {

    try {

        await db.query("SELECT 1");

        res.status(200).json({
            status: "healthy",
            database: "connected"
        });

    } catch (error) {

        res.status(503).json({
            status: "unhealthy",
            database: "disconnected"
        });

    }

});

// Get all tasks

app.get("/tasks", async (req, res) => {

    try {

        const [tasks] = await db.execute(
            "SELECT id, title, created_at FROM tasks ORDER BY id DESC"
        );

        res.status(200).json(tasks);

    } catch (error) {

        console.error("Error fetching tasks:", error);

        res.status(500).json({
            error: "Unable to fetch tasks"
        });

    }

});

// Create a new task

app.post("/tasks", async (req, res) => {

    try {

        const { title } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {

            return res.status(400).json({
                error: "Task title is required"
            });

        }

        const [result] = await db.execute(
            "INSERT INTO tasks (title) VALUES (?)",
            [title.trim()]
        );

        res.status(201).json({
            message: "Task created successfully",
            id: result.insertId,
            title: title.trim()
        });

    } catch (error) {

        console.error("Error creating task:", error);

        res.status(500).json({
            error: "Unable to create task"
        });

    }

});

// Start backend server

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {

    console.log(`Backend server running on port ${PORT}`);

});
