import express from "express";
import authController from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);

router.post("/logout", authMiddleware, authController.logoutUser);
router.get("/me", authMiddleware, authController.getMe);

export default router;
