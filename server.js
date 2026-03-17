const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// ✅ SOCKET.IO SETUP
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// 👥 WAITING USERS
let waitingUsers = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // 🧑 username save
  socket.on("join", (data) => {
    socket.username = data.username;
  });

  // 🔄 matchmaking
  socket.on("join-queue", () => {
    if (waitingUsers.length > 0) {
      const partner = waitingUsers.pop();

      // 🎯 MATCH
      socket.emit("matched", {
        partnerUsername: partner.username,
      });

      partner.socket.emit("matched", {
        partnerUsername: socket.username,
      });

      // 🔗 link both users
      socket.partner = partner.socket;
      partner.socket.partner = socket;

    } else {
      waitingUsers.push({
        socket,
        username: socket.username,
      });
    }
  });

  // ❌ disconnect handle
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    // remove from queue
    waitingUsers = waitingUsers.filter(
      (user) => user.socket.id !== socket.id
    );

    // notify partner
    if (socket.partner) {
      socket.partner.emit("partner-disconnected");
      socket.partner.partner = null;
    }
  });
});

// 🌐 TEST ROUTE
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// 🔥 IMPORTANT (RENDER FIX)
const PORT = process.env.PORT || 3001;

// ⚡ MUST FOR RENDER
server.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});