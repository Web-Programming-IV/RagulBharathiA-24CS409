Aim
To implement secure user registration and login authentication using JSON Web Tokens
(JWT) in a Node.js and Express application.
Algorithm
1. Create a Node.js application.
2. Install Express, Mongoose, bcrypt and JWT packages.
3. Connect the application to MongoDB.
4. Create a user schema.
5. Implement user registration.
6. Hash the password using bcrypt.
7. Implement login authentication.
8. Generate a JWT after successful login.
9. Verify the JWT to access protected routes.
Software Required
• Visual Studio Code
• Node.js
• MongoDB
• Express.js
• Mongoose
• JSON Web Token
• Bcrypt
• Postman
Program
1. Install Packages
mkdir JWT-Authentication
cd JWT-Authentication
npm init -y
npm install express mongoose bcryptjs jsonwebtoken dotenv
2. Environment File – .env
MONGO_URI=mongodb://127.0.0.1:27017/authdb
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
3. Backend Program – server.js
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const app = express();
app.use(express.json());
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));
const userSchema = new mongoose.Schema({
username: String,
email: { type: String, unique: true },
password: String
});
const User = mongoose.model("User", userSchema);
app.post("/register", async (req, res) => {
try {
const { username, email, password } = req.body;
if (!username || !email || !password) {
return res.status(400).json({ message: "All fields are required" });
}
const existingUser = await User.findOne({ email });
if (existingUser) {
return res.status(409).json({ message: "Email already registered" });
}
const hashedPassword = await bcrypt.hash(password, 10);
await User.create({ username, email, password: hashedPassword });
res.status(201).json({ message: "Registration successful" });
} catch (error) {
res.status(500).json({ message: "Server error" });
}
});
app.post("/login", async (req, res) => {
try {
const { email, password } = req.body;
const user = await User.findOne({ email });
if (!user) {
return res.status(401).json({ message: "Invalid credentials" });
}
const validPassword = await bcrypt.compare(password, user.password);
if (!validPassword) {
return res.status(401).json({ message: "Invalid credentials" });
}
const token = jwt.sign(
{ id: user._id },
process.env.JWT_SECRET,
{ expiresIn: "1h" }
);
res.json({ message: "Login successful", token });
} catch (error) {
res.status(500).json({ message: "Server error" });
}
});
function verifyToken(req, res, next) {
const authHeader = req.headers.authorization;
const token = authHeader?.startsWith("Bearer ")
? authHeader.slice(7) : null;
if (!token) {
return res.status(401).json({ message: "Access denied" });
}
try {
req.user = jwt.verify(token, process.env.JWT_SECRET);
next();
} catch (error) {
res.status(403).json({ message: "Invalid or expired token" });
}
}
app.get("/dashboard", verifyToken, (req, res) => {
res.json({
message: "Welcome to protected dashboard",
userId: req.user.id
});
});
app.listen(process.env.PORT, () => {
console.log("Server running on port 5000");
});
4. Run and Test
node server.js
Test registration:
POST http://localhost:5000/register
Request body:
{ "username": "Ragul", "email": "ragul@example.com", "password": "student123" }
Test login:
POST http://localhost:5000/login
Request body:
{ "email": "ragul@example.com", "password": "student123" }
Test protected dashboard:
GET http://localhost:5000/dashboard
Authorization header:
Authorization: Bearer YOUR_TOKEN

Result
Thus, user registration and login authentication were successfully implemented using JWT.
