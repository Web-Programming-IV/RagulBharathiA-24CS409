Aim
To develop a real-time web application using WebSockets and Socket.IO to enable instant
communication between clients and the server without refreshing the webpage.
Algorithm
1. Create a Node.js project.
2. Install Express.js and Socket.IO.
3. 4. 5. 6. 7. 8. 9. Create an HTTP server using Express.
Initialize Socket.IO on the server.
Establish a connection between the client and server.
Listen for messages from connected clients.
Broadcast received messages to all connected clients.
Display messages instantly on the React frontend.
Test real-time communication using multiple browser tabs.
Software Required
• Visual Studio Code
• Node.js
• React.js
• Express.js
• Socket.IO
• Web Browser
Program
1. Backend Setup
mkdir WebSocket-Application
cd WebSocket-Application
mkdir backend
cd backend
npm init -y
npm install express socket.io cors
2. Backend Program – backend/server.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, {
cors: {
origin: "http://localhost:5173",
methods: ["GET", "POST"]
}
});
io.on("connection", (socket) => {
console.log("User connected:", socket.id);
socket.on("sendMessage", (message) => {
io.emit("receiveMessage", message);
});
socket.on("disconnect", () => {
console.log("User disconnected:", socket.id);
});
});
server.listen(5000, () => {
console.log("WebSocket server running on port 5000");
});
3. Frontend Setup (new terminal, in WebSocket-Application)
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install socket.io-client
4. Frontend Program – frontend/src/App.jsx
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
const socket = io("http://localhost:5000");
function App() {
const [message, setMessage] = useState("");
const [messages, setMessages] = useState([]);
useEffect(() => {
function handleMessage(data) {
setMessages(previous => [...previous, data]);
}
socket.on("receiveMessage", handleMessage);
return () => {
socket.off("receiveMessage", handleMessage);
};
}, []);
function sendMessage(e) {
e.preventDefault();
if (message.trim() === "") return;
socket.emit("sendMessage", message);
setMessage("");
}
return (
<div style={{ margin: "50px" }}>
<h1>Real-Time Chat Application</h1>
<form onSubmit={sendMessage}>
<input
value={message}
onChange={e => setMessage(e.target.value)}
placeholder="Enter message"
/>
<button type="submit">Send</button>
</form>
<h2>Messages</h2>
{messages.map((msg, index) => (
<p key={index}>{msg}</p>
))}
</div>
);
}
export default App;
5. Execution
Backend (in backend folder): node server.js
Frontend (in frontend folder): npm run dev
Open http://localhost:5173 in two different browser tabs.
Type a message in one tab; it appears immediately in both tabs.

Result
Thus, a real-time web application was successfully developed using WebSockets and
Socket.IO for instant communication between clients.
