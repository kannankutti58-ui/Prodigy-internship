const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

let users = {};   // Store accounts: { username: password }
let rooms = {};   // Store active users per room: { roomName: [usernames] }

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Serve login page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

// Register a new user
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  if(users[username]) {
    return res.send("❌ Username already exists. <a href='/'>Try again</a>");
  }
  users[username] = password;
  return res.send("✅ Account created! <a href='/'>Login now</a>");
});

// Login user
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if(!users[username] || users[username] !== password) {
    return res.send("❌ Invalid username/password. <a href='/'>Try again</a>");
  }
  // After login → go to room page
  res.sendFile(path.join(__dirname, "public", "room.html"));
});

// Socket.IO events
io.on("connection", (socket) => {
  console.log("A user connected");

  // Join room
  socket.on("joinRoom", ({ username, room }) => {
    socket.join(room);
    socket.username = username;
    socket.room = room;

    if(!rooms[room]) rooms[room] = [];
    rooms[room].push(username);

    // Notify room
    io.to(room).emit("chatMessage", { username: "System", msg: `${username} joined the room` });

    // Update active users list
    io.to(room).emit("updateUsers", rooms[room]);
  });

  // Receive and broadcast message
  socket.on("chatMessage", (msg) => {
    io.to(socket.room).emit("chatMessage", { username: socket.username, msg });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    if(socket.room && socket.username) {
      // Remove user from room
      rooms[socket.room] = rooms[socket.room].filter(u => u !== socket.username);

      // Notify room
      io.to(socket.room).emit("chatMessage", { username: "System", msg: `${socket.username} left the room` });

      // Update active users list
      io.to(socket.room).emit("updateUsers", rooms[socket.room]);
    }
    console.log("A user disconnected");
  });
});

// Start server
server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
