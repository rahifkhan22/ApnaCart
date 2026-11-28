import express from "express";
import cartController from "../controllers/cart.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, cartController.getCart);
router.post("/add", authMiddleware, cartController.addToCart);
router.patch("/items/:itemId", authMiddleware, cartController.updateCartItem);
router.delete("/items/:itemId", authMiddleware, cartController.removeCartItem);
router.delete("/clear", authMiddleware, cartController.clearCart);

export default router;
