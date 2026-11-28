import mongoose from "mongoose";
import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";

async function getCart(req, res) {
    try {
        const cart = await cartModel
            .findOne({ user: req.user._id })
            .populate("items.product", "name price imageUrl stock");

        if (!cart) {
            return res.status(200).json({
                cart: {
                    items: [],
                    totalAmount: 0
                }
            });
        }

        let totalAmount = 0;

        for (const item of cart.items) {
            totalAmount += item.product.price * item.quantity;
        }

        const cartObject = cart.toObject();
        cartObject.totalAmount = totalAmount;

        return res.status(200).json({
            cart: cartObject
        });
    } catch (error) {
        console.error("Failed to load cart:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function addToCart(req, res) {
    try {
        const { productId, size, color, quantity } = req.body || {};

        if (
            !productId ||
            !size ||
            !color ||
            typeof quantity !== "number" ||
            !Number.isFinite(quantity) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Product, size, color and quantity are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await productModel.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!product.sizes.includes(size)) {
            return res.status(400).json({
                message: "Size not available"
            });
        }

        if (!product.colors.includes(color)) {
            return res.status(400).json({
                message: "Color not available"
            });
        }

        let cart = await cartModel.findOne({ user: req.user._id });

        if (!cart) {
            cart = await cartModel.create({
                user: req.user._id,
                items: []
            });
        }

        const existingItem = cart.items.find((item) => {
            return (
                item.product.toString() === productId &&
                item.size === size &&
                item.color === color
            );
        });

        const newQtyForThisLine = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        let otherVariantsTotal = 0;

        for (const item of cart.items) {
            if (
                item.product.toString() === productId &&
                item !== existingItem
            ) {
                otherVariantsTotal += item.quantity;
            }
        }

        const totalRequired = otherVariantsTotal + newQtyForThisLine;

        if (product.stock < totalRequired) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        if (existingItem) {
            existingItem.quantity = newQtyForThisLine;
        } else {
            cart.items.push({
                product: productId,
                size,
                color,
                quantity
            });
        }

        await cart.save();
        await cart.populate("items.product", "name price imageUrl stock");

        let totalAmount = 0;

        for (const item of cart.items) {
            totalAmount += item.product.price * item.quantity;
        }

        const cartObject = cart.toObject();
        cartObject.totalAmount = totalAmount;

        return res.status(200).json({
            cart: cartObject
        });
    } catch (error) {
        console.error("Failed to add item to cart:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function updateCartItem(req, res) {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body || {};

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                message: "Invalid cart item ID"
            });
        }

        if (
            typeof quantity !== "number" ||
            !Number.isFinite(quantity) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        const cart = await cartModel.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find((cartItem) => {
            return cartItem._id.toString() === itemId;
        });

        if (!item) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        const product = await productModel.findById(item.product);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let otherVariantsTotal = 0;

        for (const cartItem of cart.items) {
            if (
                cartItem.product.toString() === item.product.toString() &&
                cartItem !== item
            ) {
                otherVariantsTotal += cartItem.quantity;
            }
        }

        const totalRequired = otherVariantsTotal + quantity;

        if (product.stock < totalRequired) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        item.quantity = quantity;

        await cart.save();
        await cart.populate("items.product", "name price imageUrl stock");

        let totalAmount = 0;

        for (const cartItem of cart.items) {
            totalAmount += cartItem.product.price * cartItem.quantity;
        }

        const cartObject = cart.toObject();
        cartObject.totalAmount = totalAmount;

        return res.status(200).json({
            cart: cartObject
        });
    } catch (error) {
        console.error("Failed to update cart item:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function removeCartItem(req, res) {
    try {
        const { itemId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                message: "Invalid cart item ID"
            });
        }

        const cart = await cartModel.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const itemIndex = cart.items.findIndex((cartItem) => {
            return cartItem._id.toString() === itemId;
        });

        if (itemIndex === -1) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        cart.items.pull(itemId);

        await cart.save();
        await cart.populate("items.product", "name price imageUrl stock");

        let totalAmount = 0;

        for (const item of cart.items) {
            totalAmount += item.product.price * item.quantity;
        }

        const cartObject = cart.toObject();
        cartObject.totalAmount = totalAmount;

        return res.status(200).json({
            cart: cartObject
        });
    } catch (error) {
        console.error("Failed to remove cart item:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function clearCart(req, res) {
    try {
        const cart = await cartModel.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(200).json({
                message: "Cart cleared"
            });
        }

        cart.items = [];

        await cart.save();

        return res.status(200).json({
            message: "Cart cleared"
        });
    } catch (error) {
        console.error("Failed to clear cart:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

const cartController = {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
};

export default cartController;
