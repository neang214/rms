import { Server } from "socket.io";
import jwt from "jsonwebtoken";

const allowedOrigins = [
  "https://zoom-rms.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map(s => s.trim().replace(/\/$/, "")) : []),
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",").map(s => s.trim().replace(/\/$/, "")) : [])
];

export const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  const cleanOrigin = origin.replace(/\/$/, "");
  if (
    allowedOrigins.includes(cleanOrigin)
  ) return true;
  if (process.env.NODE_ENV !== "production") {
    if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin)) {
      return true;
    }
    if (/^https?:\/\/.*\.ngrok(-free)?\.(app|dev)$/.test(origin)) {
      return true;
    }
  }
  return false;
};

let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) return callback(null, true);
        return callback(new Error(`Socket CORS blocked for origin: ${origin}`));
      },
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    // Every join is checked against a real login (JWT).
    // Staff may only join their own role's room; admin may join any.
    socket.on("join_role", (role, token) => {
      const validRoles = ["kitchen", "barista", "cashier", "admin"];
      if (!validRoles.includes(role) || typeof token !== "string") return;
      try {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        if (user.role === role || user.role === "admin") {
          socket.join(`role:${role}`);
        }
      } catch {
        // invalid or expired token: join nothing
      }
    });

    // Staff and stands (admin, cashier, kiosk) may watch a table's updates.
    socket.on("join_table", (tableId, auth) => {
      const id = parseInt(tableId);
      if (!id || typeof auth?.token !== "string") return;
      try {
        const user = jwt.verify(auth.token, process.env.JWT_SECRET);
        if (["admin", "cashier", "kiosk"].includes(user.role)) socket.join(`table:${id}`);
      } catch {
        // invalid credentials: join nothing
      }
    });

    socket.on("leave_table", (tableId) => {
      if (tableId) {
        socket.leave(`table:${tableId}`);
      }
    });

    socket.on("disconnect", () => {
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error("Socket.IO has not been initialized yet");
  }
  return io;
}
