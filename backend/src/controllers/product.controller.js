import mongoose from "mongoose";
import productModel from "../models/product.model.js";
import cartModel from "../models/cart.model.js";

const allowedUpdateFields = [
    "name",
    "description",
    "price",
    "category",
    "artist",
    "sizes",
    "colors",
    "imageUrl",
    "stock"
];

async function getProducts(req, res) {
    try {
        let page = 1;
        let limit = 12;

        if (req.query.page !== undefined) {
            const pageValue = String(req.query.page).trim();
            page = Number(pageValue);

            if (pageValue === "" || !Number.isInteger(page)) {
                return res.status(400).json({
                    message: "Invalid pagination parameters"
                });
            }
        }

        if (req.query.limit !== undefined) {
            const limitValue = String(req.query.limit).trim();
            limit = Number(limitValue);

            if (limitValue === "" || !Number.isInteger(limit)) {
                return res.status(400).json({
                    message: "Invalid pagination parameters"
                });
            }
        }

        if (page < 1) {
            page = 1;
        }

        if (limit < 1) {
            limit = 1;
        }

        if (limit > 100) {
            limit = 100;
        }

        let sortValue = req.query.sort;

        if (
            sortValue !== "newest" &&
            sortValue !== "price_asc" &&
            sortValue !== "price_desc"
        ) {
            sortValue = "newest";
        }

        let sortObject = { createdAt: -1 };

        if (sortValue === "price_asc") {
            sortObject = { price: 1 };
        }

        if (sortValue === "price_desc") {
            sortObject = { price: -1 };
        }

        const query = {};

        if (req.query.search) {
            const search = String(req.query.search);
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const searchRegex = new RegExp(escapedSearch, "i");

            query.$or = [
                { name: searchRegex },
                { artist: searchRegex },
                { category: searchRegex }
            ];
        }

        if (req.query.category) {
            query.category = req.query.category;
        }

        if (req.query.artist) {
            query.artist = req.query.artist;
        }

        const totalProducts = await productModel.countDocuments(query);

        const products = await productModel
            .find(query)
            .sort(sortObject)
            .skip((page - 1) * limit)
            .limit(limit);

        const totalPages = Math.ceil(totalProducts / limit);

        return res.status(200).json({
            products,
            totalPages,
            currentPage: page,
            totalProducts
        });
    } catch (error) {
        console.error("Failed to load products:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function getProductById(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json(product);
    } catch (error) {
        console.error("Failed to load product:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function createProduct(req, res) {
    try {
        const {
            name,
            description,
            price,
            category,
            artist,
            sizes,
            colors,
            imageUrl,
            stock
        } = req.body || {};

        if (
            !name ||
            !description ||
            price === undefined ||
            price === null ||
            !category ||
            !artist ||
            !Array.isArray(sizes) ||
            sizes.length === 0 ||
            !Array.isArray(colors) ||
            colors.length === 0 ||
            !imageUrl
        ) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const product = await productModel.create({
            name,
            description,
            price,
            category,
            artist,
            sizes,
            colors,
            imageUrl,
            stock
        });

        return res.status(201).json(product);
    } catch (error) {
        console.error("Failed to create product:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function updateProduct(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const body = req.body || {};
        const updates = {};

        for (const field of allowedUpdateFields) {
            if (body[field] !== undefined) {
                updates[field] = body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const updatedProduct = await productModel.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        return res.status(200).json(updatedProduct);
    } catch (error) {
        console.error("Failed to update product:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

async function deleteProduct(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        await cartModel.updateMany(
            { "items.product": id },
            { $pull: { items: { product: id } } }
        );

        await productModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Product deleted"
        });
    } catch (error) {
        console.error("Failed to delete product:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

const productController = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};

export default productController;
