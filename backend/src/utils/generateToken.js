import jwt from "jsonwebtoken";
 
export const generateToken = (user, res) => {
  const token = jwt.sign({ 
      userId:   user.user_id,
      username: user.username,
      role:     user.role,
   }, process.env.JWT_SECRET, {
    expiresIn: user.role === "kiosk" ? "30d" : "1d",
  });
 
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    ...(user.role === "kiosk" ? { maxAge: 30 * 24 * 60 * 60 * 1000 } : {}),
  });
 
  return token;
};
 