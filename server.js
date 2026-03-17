const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

let waitingUsers = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (data) => {
    socket.username = data.username;
  });

  socket.on("join-queue", () => {
    if (waitingUsers.length > 0) {
      const partner = waitingUsers.pop();

      // MATCH BOTH USERS
      socket.emit("matched", {
        partnerUsername: partner.username,
      });

      partner.socket.emit("matched", {
        partnerUsername: socket.username,
      });

      // STORE EACH OTHER
      socket.partner = partner.socket;
      partner.socket.partner = socket;

    } else {
      waitingUsers.push({
        socket,
        username: socket.username,
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// 🔥 IMPORTANT FIX
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});