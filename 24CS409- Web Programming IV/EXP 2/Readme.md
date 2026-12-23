Aim
To develop RESTful APIs using Express.js and MongoDB to perform Create, Read, Update
and Delete (CRUD) operations.
Algorithm
1. Create a Node.js project.
2. 3. 4. 5. 6. Install Express.js, Mongoose and dotenv.
Connect the application to MongoDB.
Define a student schema and model.
Create API routes for CRUD operations.
Test the APIs using Postman.
7. Verify database operations.
Software Required
• Visual Studio Code
• Node.js
• MongoDB or MongoDB Atlas
• Express.js
• Mongoose
• Postman
Program
1. Install Dependencies
mkdir REST-API
cd REST-API
npm init -y
npm install express mongoose dotenv
2. Environment File – .env
MONGO_URI=mongodb://127.0.0.1:27017/studentdb
PORT=5000
3. Backend Program – server.js
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const app = express();
app.use(express.json());
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));
const studentSchema = new mongoose.Schema({
name: String,
department: String,
year: Number
});
const Student = mongoose.model("Student", studentSchema);
app.post("/students", async (req, res) => {
const student = await Student.create(req.body);
res.status(201).json(student);
});
app.get("/students", async (req, res) => {
const students = await Student.find();
res.json(students);
});
app.put("/students/:id", async (req, res) => {
const student = await Student.findByIdAndUpdate(
req.params.id, req.body, { new: true, runValidators: true }
);
if (!student) {
return res.status(404).json({ message: "Student not found" });
}
res.json(student);
});
app.delete("/students/:id", async (req, res) => {
const student = await Student.findByIdAndDelete(req.params.id);
if (!student) {
return res.status(404).json({ message: "Student not found" });
}
res.json({ message: "Student deleted successfully" });
});
app.listen(process.env.PORT, () => {
console.log("Server running on port 5000");
});
4. Run and Test
node server.js
Test using Postman:
POST http://localhost:5000/students
GET http://localhost:5000/students
PUT http://localhost:5000/students/STUDENT_ID
DELETE http://localhost:5000/students/STUDENT_ID
Example POST body:
{ "name": "Ragul", "department": "CSE", "year": 3 }

Result
Thus, RESTful APIs were successfully developed using Express.js and MongoDB to perform
CRUD operations.
