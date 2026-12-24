
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

app.use(cors({
    origin: [
        "http://localhost:3000",
        process.env.CLIENT_URL
    ].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
}));

// Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, { timestamps: true });

// Task Model
const Task = mongoose.model("Task", taskSchema);

// Health Check
app.get("/", (req, res) => {
    res.send("Task Manager app is running successfully with MongoDB.");
});

// Add Task
app.post("/tasks", async (req, res) => {
    try {
        const task = new Task(req.body);
        await task.save();

        res.status(201).json({
            message: "Task saved successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Fetch All Tasks
app.get("/tasks", async (req, res) => {
    try {
        const output = await Task.find();
        res.status(200).json(output);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Fetch Task By ID
app.get("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Update Task
app.put("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Delete Task
app.delete("/tasks/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json({
            message: "Deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// MongoDB Connection
if (!process.env.MONGO_URI) {
    console.error("MONGO_URI environment variable is missing!");
    process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
        process.exit(1);
    });
