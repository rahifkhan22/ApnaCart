import express from "express";
import orderController from "../controllers/order.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";

const router = express.Router();

router.get(
    "/orders",
    authMiddleware,
    adminMiddleware,
    orderController.getAllOrders
);

router.patch(
    "/orders/:orderId/status",
    authMiddleware,
    adminMiddleware,
    orderController.updateOrderStatus
);

export default router;
