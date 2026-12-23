Aim
To develop a full-stack web application by integrating a React frontend with an Express.js
backend and MongoDB database.
Algorithm
1. 2. 3. 4. 5. 6. 7. 8. Create a backend using Node.js and Express.js.
Connect the backend with MongoDB.
Create API endpoints to manage task information.
Create a React frontend application.
Install Axios to communicate with the backend.
Send HTTP requests from React to Express.
Store and retrieve task details from MongoDB.
Display retrieved data on the frontend.
Software Required
• Visual Studio Code
• Node.js
• React.js
• Express.js
• MongoDB
• Mongoose
• Axios
• Web Browser
Program
1. Backend Setup
mkdir Fullstack-Application
cd Fullstack-Application
mkdir backend
cd backend
npm init -y
npm install express mongoose cors dotenv
2. Environment File – backend/.env
MONGO_URI=mongodb://127.0.0.1:27017/fullstackdb
PORT=5000
3. Backend Program – backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const app = express();
app.use(cors());
app.use(express.json());
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));
const taskSchema = new mongoose.Schema({
title: { type: String, required: true }
});
const Task = mongoose.model("Task", taskSchema);
app.get("/api/tasks", async (req, res) => {
const tasks = await Task.find();
res.json(tasks);
});
app.post("/api/tasks", async (req, res) => {
try {
const task = await Task.create({ title: req.body.title });
res.status(201).json(task);
} catch (error) {
res.status(400).json({ message: "Unable to add task" });
}
});
app.listen(process.env.PORT, () => {
console.log("Backend running on port 5000");
});
4. Frontend Setup (new terminal, in Fullstack-Application)
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install axios
5. Frontend Program – frontend/src/App.jsx
import { useEffect, useState } from "react";
import axios from "axios";
const API = "http://localhost:5000/api/tasks";
function App() {
const [title, setTitle] = useState("");
const [tasks, setTasks] = useState([]);
async function loadTasks() {
try {
const response = await axios.get(API);
setTasks(response.data);
} catch (error) {
console.log("Unable to load tasks");
}
}
useEffect(() => {
loadTasks();
}, []);
async function addTask(e) {
e.preventDefault();
if (!title.trim()) return;
try {
await axios.post(API, { title });
setTitle("");
loadTasks();
} catch (error) {
alert("Unable to add task");
}
}
return (
<div>
<h1>Student Task Manager</h1>
<form onSubmit={addTask}>
<input
value={title}
onChange={e => setTitle(e.target.value)}
placeholder="Enter task"
/>
<button type="submit">Add Task</button>
</form>
<h2>Task List</h2>
{tasks.map(task => (
<p key={task._id}>{task.title}</p>
))}
</div>
);
}
export default App;
6. Execution
Backend (in backend folder): node server.js
Frontend (in frontend folder): npm run dev
Open http://localhost:5173

Result
Thus, a full-stack web application was successfully developed by connecting React frontend
with Express.js backend and MongoDB database.
