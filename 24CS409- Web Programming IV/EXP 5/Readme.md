Aim
To develop a React form with input validation and error handling to ensure that users enter
valid information before submitting the form.
Algorithm
1. Create a React application.
2. 3. 4. 5. 6. 7. Design a registration form using JSX.
Create state variables for input fields.
Accept user details through input fields.
Validate name, email and password.
Display error messages for invalid inputs.
Display a success message when all inputs are valid.
8. Clear the form after successful submission.
Software Required
• Visual Studio Code
• Node.js
• React.js
• Vite
• Web Browser
Program
1. Create React Application
npm create vite@latest form-validation -- --template react
cd form-validation
npm install
npm run dev
2. Frontend Program – src/App.jsx
import { useState } from "react";
function App() {
const [form, setForm] = useState({
name: "",
email: "",
password: ""
});
const [errors, setErrors] = useState({});
const [message, setMessage] = useState("");
function validate() {
const newErrors = {};
if (!form.name.trim()) {
newErrors.name = "Name is required";
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
newErrors.email = "Enter a valid email";
}
if (form.password.length < 6) {
newErrors.password = "Password must contain at least 6 characters";
}
return newErrors;
}
function handleSubmit(e) {
e.preventDefault();
const validationErrors = validate();
setErrors(validationErrors);
setMessage("");
if (Object.keys(validationErrors).length === 0) {
setMessage("Registration successful!");
setForm({ name: "", email: "", password: "" });
}
}
return (
<div style={{ width: "350px", margin: "50px auto" }}>
<h1>Registration Form</h1>
<form onSubmit={handleSubmit}>
<input
type="text"
placeholder="Enter Name"
value={form.name}
onChange={e => setForm({ ...form, name: e.target.value })}
/>
<p style={{ color: "red" }}>{errors.name}</p>
<input
type="email"
placeholder="Enter Email"
value={form.email}
onChange={e => setForm({ ...form, email: e.target.value })}
/>
<p style={{ color: "red" }}>{errors.email}</p>
<input
type="password"
placeholder="Enter Password"
value={form.password}
onChange={e => setForm({ ...form, password: e.target.value })}
/>
<p style={{ color: "red" }}>{errors.password}</p>
<button type="submit">Register</button>
</form>
<h3 style={{ color: "green" }}>{message}</h3>
</div>
);
}
export default App;

Result
Thus, a React registration form with input validation and error handling was successfully
developed.
