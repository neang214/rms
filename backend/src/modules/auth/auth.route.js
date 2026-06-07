import express from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { loginLimiter } from "../../middleware/rateLimiter.js";
import * as authController from "./auth.controller.js";

const router = express.Router();

router.post("/login", loginLimiter, authController.login);
router.get("/me", authenticate, authController.checkAuth);
router.post("/logout", authController.logout);

export default router;
