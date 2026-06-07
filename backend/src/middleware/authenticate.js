import jwt from "jsonwebtoken";
import prisma from "../utils/db.js";
import { isAllowedOrigin } from "../sockets/index.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// Reads the login from the Authorization header (what the app sends) or the
// cookie. Returns { user, viaCookie } or null. The role always comes from the
// database, so a deleted or demoted user loses access immediately instead of
// keeping the old role until the token expires.
async function resolveUser(req) {
  const header = req.headers.authorization?.replace(/^Bearer\s+/, "");
  const token = header || req.cookies?.token;
  if (!token) return null;

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { user_id: decoded.userId },
    select: { user_id: true, username: true, role: true },
  });
  if (!dbUser) return null;

  return {
    user: { userId: dbUser.user_id, username: dbUser.username, role: dbUser.role },
    viaCookie: !header,
  };
}

// CSRF guard: a browser sends the cookie automatically, even from another
// site, so a request authenticated only by cookie must come from an allowed
// origin. Requests with the Authorization header can't be forged this way.
function csrfBlocked(req, viaCookie) {
  if (!viaCookie || SAFE_METHODS.includes(req.method)) return false;
  const origin = req.headers.origin;
  return !origin || !isAllowedOrigin(origin);
}

export const authenticate = async (req, res, next) => {
  try {
    const result = await resolveUser(req);
    if (!result) {
      return res.status(401).json({ message: "Unauthorized: Invalid, expired or missing token" });
    }
    if (csrfBlocked(req, result.viaCookie)) {
      return res.status(403).json({ message: "Forbidden: request origin not allowed" });
    }
    req.user = result.user;
    next();
  } catch (error) {
    console.error("authenticate error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
