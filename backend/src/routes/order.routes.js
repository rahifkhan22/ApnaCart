import express from "express";
import orderController from "../controllers/order.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", authMiddleware, orderController.placeOrder);
router.get("/", authMiddleware, orderController.getMyOrders);

export default router;
