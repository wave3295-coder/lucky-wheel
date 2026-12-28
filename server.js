const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const ADMIN_PIN = process.env.ADMIN_PIN || "246810";
const rooms = new Map();

// Serve only the public-facing files stored at the repository root.
app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/admin", (_req, res) => res.sendFile(path.join(__dirname, "admin.html")));
app.get("/display", (_req, res) => res.sendFile(path.join(__dirname, "display.html")));
app.get("/style.css", (_req, res) => res.sendFile(path.join(__dirname, "style.css")));
app.get("/admin.js", (_req, res) => res.sendFile(path.join(__dirname, "admin.js")));
app.get("/display.js", (_req, res) => res.sendFile(path.join(__dirname, "display.js")));
app.get("/health", (_req, res) => res.json({ ok: true, service: "remote-lucky-wheel" }));

function cleanRoom(value) {
  return String(value || "CLASSROOM").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24) || "CLASSROOM";
}
function getRoom(id) {
  if (!rooms.has(id)) rooms.set(id, {
    id, names: ["ตัวอย่าง 1", "ตัวอย่าง 2", "ตัวอย่าง 3", "ตัวอย่าง 4"],
    winner: null, history: [], spinning: false, locked: false,
    forcedWinner: null, updatedAt: Date.now()
  });
  return rooms.get(id);
}
function snapshot(room) {
  return {
    id: room.id, names: room.names, winner: room.winner,
    history: room.history.slice(0, 30), spinning: room.spinning,
    locked: room.locked, updatedAt: room.updatedAt
  };
}
function broadcast(room) {
  room.updatedAt = Date.now();
  io.to(room.id).emit("state", snapshot(room));
}
io.on("connection", socket => {
  socket.on("join", ({ room: rawRoom, role, pin } = {}, done = () => {}) => {
    const id = cleanRoom(rawRoom);
    if (role === "admin" && String(pin || "") !== ADMIN_PIN) {
      done({ ok: false, error: "รหัสผู้ควบคุมไม่ถูกต้อง" }); return;
    }
    socket.join(id);
    socket.data.room = id;
    socket.data.role = role === "admin" ? "admin" : "display";
    done({ ok: true, state: snapshot(getRoom(id)), role: socket.data.role });
  });

  socket.on("updateNames", names => {
    const room = getRoom(socket.data.room);
    if (!room || socket.data.role !== "admin" || room.spinning) return;
    room.names = Array.isArray(names) ? names.map(x => String(x).trim()).filter(Boolean).slice(0, 5000) : [];
    room.winner = null;
    broadcast(room);
  });

  socket.on("spin", () => {
    const room = getRoom(socket.data.room);
    if (!room || socket.data.role !== "admin" || room.spinning || !room.names.length) return;
    const selected = room.forcedWinner && room.names.includes(room.forcedWinner)
      ? room.forcedWinner
      : room.names[crypto.randomInt(room.names.length)];
    room.forcedWinner = null;
    room.locked = false;
    room.winner = selected;
    room.spinning = true;
    broadcast(room);
    setTimeout(() => {
      room.spinning = false;
      room.history.unshift({ name: selected, at: Date.now() });
      broadcast(room);
    }, 5200);
  });

  socket.on("lockWinner", name => {
    const room = getRoom(socket.data.room);
    if (!room || socket.data.role !== "admin") return;
    const candidate = String(name || "").trim();
    if (!room.names.includes(candidate)) return;
    room.forcedWinner = candidate;
    room.locked = true;
    broadcast(room);
  });
  socket.on("unlockWinner", () => {
    const room = getRoom(socket.data.room);
    if (!room || socket.data.role !== "admin") return;
    room.forcedWinner = null;
    room.locked = false;
    broadcast(room);
  });
  socket.on("clearHistory", () => {
    const room = getRoom(socket.data.room);
    if (!room || socket.data.role !== "admin") return;
    room.history = [];
    room.winner = null;
    broadcast(room);
  });
  socket.on("disconnect", () => {});
});

server.listen(PORT, "0.0.0.0", () => console.log(`Remote Lucky Wheel listening on ${PORT}`));