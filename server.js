//1. initialise the express
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 5000;

//2. all our app is going to use json
app.use(express.json());

//3. Connect to MongoDB
mongoose.connect("mongodb+srv://tharagaiulaganathan25_db_user:dX0BiCXVHNeZyccE@cluster0.95ol8c8.mongodb.net/
TaskDB")
.then(() => {
    console.log("MongoDB connected successfully!");

    // Start server after MongoDB connection
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));

// Enable cors at the server side. 
const cors = require('cors')
const corsOption = {
    origin: ['http://localhost:3000'], //React / FrontEnd port no
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
}
app.use(cors(corsOption));

//4. Create database schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, { timestamps: true }); // automatically adds createdAt and updatedAt

//5. Create a Task model
const Task = mongoose.model("Task", taskSchema);

//6. health check of the app
app.get("/", (req, res) => {
    res.send("Task Manager app is running successfully with MongoDB.");
});

//7. Add Task
app.post("/tasks", async (req, res) => {
    try {
        const task = new Task(req.body);
        const result = await task.save();
        console.log(result);
        res.send("Task saved successfully");
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//8. Fetch all tasks
app.get("/tasks", async (req, res) => {
    try {
        const output = await Task.find();
        res.send(output);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//9. Fetch Task by Id -> url parameter
app.get("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ error: "Task not found with ID: " + req.params.id });
        }
        res.send(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//10. Update Task by Id (updatedAt automatic ah maarum)
app.put("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!task) {
            return res.status(404).json({ error: "Task not found with ID: " + req.params.id });
        }
        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//11. Delete Task by Id
app.delete("/tasks/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ error: "Task not found with ID: " + req.params.id });
        }
        res.status(200).json({ message: "Deleted successfully with id : " + req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
