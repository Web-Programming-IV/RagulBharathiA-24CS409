Aim
To design and develop an interactive user interface using React.js components, JSX and state
management.
Algorithm
1. Create a React application using Vite.
2. Install required dependencies.
3. Create a React component using JSX.
4. Use useState to manage application data.
5. Accept student names through an input field.
6. Display student data dynamically.
7. Run and verify the application.
Software Required
• Visual Studio Code
• Node.js
• React.js
• Vite
• Web Browser
Program
1. Create React Application
npm create vite@latest student-frontend -- --template react
cd student-frontend
npm install
npm run dev
2. Frontend Program – src/App.jsx
import { useState } from "react";
import "./App.css";
function App() {
const [name, setName] = useState("");
const [students, setStudents] = useState([]);
function addStudent() {
if (name.trim() === "") {
alert("Enter student name");
return;
}
setStudents([...students, name]);
setName("");
}
return (
<div className="container">
<h1>Student Management System</h1>
<input
type="text"
placeholder="Enter student name"
value={name}
onChange={(e) => setName(e.target.value)}
/>
<button onClick={addStudent}>Add Student</button>
<h2>Student List</h2>
<ul>
{students.map((student, index) => (
<li key={index}>{student}</li>
))}
</ul>
</div>
);
}
export default App;
3. Style Sheet – src/App.css
body {
font-family: Arial, sans-serif;
background: #f0f4f8;
}
.container {
width: 400px;
margin: 80px auto;
padding: 25px;
background: white;
text-align: center;
border-radius: 10px;
}
input {
padding: 10px;
margin: 10px;
}
button {
padding: 10px 15px;
background: green;
color: white;
border: none;
cursor: pointer;
}
li {
text-align: left;
padding: 8px;
}

Result
Thus, an interactive frontend application was successfully developed using React.js with
components and state management.
