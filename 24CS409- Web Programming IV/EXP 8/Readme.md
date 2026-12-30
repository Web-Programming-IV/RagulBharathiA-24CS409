Aim
To integrate MongoDB with a React application using Express.js REST APIs and retrieve
assignment records from the database to display them dynamically on the user interface.
Algorithm
1. 2. 3. 4. 5. Start the MongoDB Atlas database and establish a connection with the Express.js
backend.
Create an Express.js REST API to retrieve assignment records from MongoDB.
Configure the API endpoint to fetch assignments belonging to the authenticated user.
Create a React application and configure Axios to communicate with the backend
API.
Create a function named getAssignments() to send a GET request to the assignment
API.
6. Use the fetchAssignments() function in React to retrieve assignment records.
7. Store the retrieved records in React state using useState().
8. Display the assignment details dynamically in the React interface.
9. Refresh the assignment list whenever the user performs an update.
10. Verify the API response and displayed records in the browser.
11. Stop the application.
Software Required
• Visual Studio Code
• Node.js and npm
• React.js
• Express.js
• MongoDB Atlas
• Web Browser (Safari / Chrome)
• Axios
• macOS / Windows Operating System
Program
PART A: Express.js Backend
File: backend/routes/assignmentRoutes.js
// Import required modules
const express = require("express");
const router = express.Router();
const Assignment = require("../models/Assignment");
// Get assignments from MongoDB
router.get("/", async (req, res) => {
try {
const assignments = await Assignment.find({
ownerId: req.auth.userId
}).sort({ createdAt: -1 });
res.json({
success: true,
count: assignments.length,
data: assignments
});
} catch (error) {
res.status(500).json({
success: false,
message: "Unable to fetch assignments"
});
}
});
module.exports = router;
PART B: React Frontend
File: web/src/services/api.js
import axios from "axios";
const API = axios.create({
baseURL: "http://localhost:5050/api",
withCredentials: true,
headers: {
"Content-Type": "application/json"
}
});
// Retrieve assignments from backend
export const getAssignments = async () => {
const response = await API.get("/assignments");
return response.data;
};
PART C: Display Data in React
File: web/src/App.jsx
// Fetch assignments from backend
const fetchAssignments = async () => {
try {
setError("");
const response = await getAssignments();
setAssignments(response.data || []);
} catch (err) {
setError(
err.response?.data?.message ||
"Unable to load assignments."
);
} finally {
setLoading(false);
}
};
// Display assignment records
{filteredAssignments.map((assignment) => (
<tr key={assignment._id}>
<td>{assignment.title}</td>
<td>{assignment.subject}</td>
<td>{formatDate(assignment.dueDate)}</td>
<td>{assignment.status}</td>
</tr>
))}
Note: The above are focused code extracts showing the MongoDB retrieval and React display
operations from the existing AssignmentHub application. The actual project also includes
authentication and authorization middleware.
Output
http://localhost:5173
AssignmentHub
Title Subject Due Date Status
ER Diagram Design DBMS 05 Jan 2027 Pending
React Form Validation Web Programming 02 Jan 2027 In Progress
Process Scheduling Report Operating Systems 28 Dec 2026 Completed
Figure 8.1: Assignment list (illustrative output with sample data)
GET http://localhost:5050/api/assignments (200 OK)
{
"success": true,
"count": 3,
"data": [
{ "title": "ER Diagram Design", "subject": "DBMS", "status": "Pending", ... },
{ "title": "React Form Validation", "subject": "Web Programming", ... },
{ "title": "Process Scheduling Report", "subject": "Operating Systems", ... }
]
}


Total
Result
Thus, MongoDB was successfully integrated with the React application using Express.js
REST APIs, and the assignment records were retrieved from the database and displayed
dynamically on the user interface.
