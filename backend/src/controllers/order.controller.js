import mongoose from "mongoose";
import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";
import orderModel from "../models/order.model.js";

class BusinessError extends Error {}

async function placeOrder(req, res) {
    let session = null;
    let createdOrder = null;

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            const cart = await cartModel
                .findOne({ user: req.user._id })
                .populate("items.product")
                .session(session);

            if (!cart || cart.items.length === 0) {
                throw new BusinessError("Cart is empty");
            }

            for (const item of cart.items) {
                if (!item.product) {
                    throw new BusinessError("A product is no longer available");
                }
            }

            const productQuantities = new Map();

            for (const item of cart.items) {
                const productId = item.product._id.toString();

                if (productQuantities.has(productId)) {
                    const entry = productQuantities.get(productId);
                    entry.totalQty += item.quantity;
                } else {
                    productQuantities.set(productId, {
                        product: item.product,
                        totalQty: item.quantity
                    });
                }
            }

            for (const [productId, entry] of productQuantities) {
                const updatedProduct = await productModel.findOneAndUpdate(
                    {
                        _id: productId,
                        stock: { $gte: entry.totalQty }
                    },
                    {
                        $inc: { stock: -entry.totalQty }
                    },
                    {
                        session,
                        new: true
                    }
                );

                if (!updatedProduct) {
                    throw new BusinessError(
                        "Insufficient stock: " + entry.product.name
                    );
                }
            }

            const orderItems = cart.items.map((item) => ({
                productId: item.product._id,
                name: item.product.name,
                imageUrl: item.product.imageUrl,
                price: item.product.price,
                size: item.size,
                color: item.color,
                quantity: item.quantity
            }));

            let totalAmount = 0;

            for (const item of orderItems) {
                totalAmount += item.price * item.quantity;
            }

            const [order] = await orderModel.create(
                [
                    {
                        user: req.user._id,
                        items: orderItems,
                        totalAmount,
                        status: "Processing"
                    }
                ],
                { session }
            );

            createdOrder = order;

            cart.items = [];
            await cart.save({ session });
        });

        return res.status(201).json({
            message: "Order placed successfully",
            order: createdOrder
        });
    } catch (error) {
        if (error instanceof BusinessError) {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error("Failed to place order:", error);

        return res.status(500).json({
            message: "Server error"
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
}

async function getMyOrders(req, res) {
    try {
        const orders = await orderModel
            .find({ user: req.user._id })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            orders
        });
    } catch (error) {
        console.error("Failed to load orders:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function getAllOrders(req, res) {
    try {
        const orders = await orderModel
            .find({})
            .populate("user", "username email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            orders
        });
    } catch (error) {
        console.error("Failed to load all orders:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function updateOrderStatus(req, res) {
    try {
        const { orderId } = req.params;
        const { status } = req.body || {};

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        if (status !== "Shipped") {
            return res.status(400).json({
                message: "Invalid status value"
            });
        }

        const order = await orderModel.findById(orderId);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (order.status === "Shipped") {
            return res.status(400).json({
                message: "Order is already shipped"
            });
        }

        const updatedOrder = await orderModel.findByIdAndUpdate(
            orderId,
            { status: "Shipped" },
            { new: true }
        );

        return res.status(200).json(updatedOrder);
    } catch (error) {
        console.error("Failed to update order status:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

const orderController = {
    placeOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
};

export default orderController;
