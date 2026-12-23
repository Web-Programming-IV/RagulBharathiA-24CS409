Aim
Node.js.
To understand and develop a basic web application using MongoDB, Express.js, React.js and
Algorithm
1. Install Node.js and MongoDB.
2. Create a project directory and initialize Node.js.
3. Install Express and CORS.
4. Create an Express server and API endpoint.
5. Create a React frontend using Vite.
6. Fetch backend data using Axios.
7. Run both applications and verify the output.
Software Required
• Visual Studio Code
• Node.js
• MongoDB
• React.js
• Express.js
• Web Browser
• Terminal
Program
1. Backend Setup
mkdir MERN-Experiment
cd MERN-Experiment
mkdir backend
cd backend
npm init -y
npm install express cors
2. Backend Program – backend/server.js
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
res.send("Welcome to MERN Stack Application");
});
app.get("/api/students", (req, res) => {
res.json([
{ id: 1, name: "Ragul", department: "CSE" },
{ id: 2, name: "Arun", department: "IT" }
]);
});
app.listen(5000, () => {
console.log("Server running on port 5000");
});
Run backend:
node server.js
3. Frontend Setup (in another terminal)
cd MERN-Experiment
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install axios
4. Frontend Program – frontend/src/App.jsx
import { useEffect, useState } from "react";
import axios from "axios";
function App() {
const [students, setStudents] = useState([]);
useEffect(() => {
axios.get("http://localhost:5000/api/students")
.then(response => setStudents(response.data))
.catch(error => console.log(error));
}, []);
return (
<div>
<h1>MERN Stack Application</h1>
<h2>Student Details</h2>
{students.map(student => (
<p key={student.id}>
{student.name} - {student.department}
</p>
))}
</div>
);
}
export default App;
Run frontend:
npm run dev
Open http://localhost:5173.



Result
Thus, a basic web application was successfully developed using the MERN Stack.
