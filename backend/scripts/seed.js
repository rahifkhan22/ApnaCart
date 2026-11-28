import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/db/db.js";
import userModel from "../src/models/user.model.js";
import productModel from "../src/models/product.model.js";

const sampleProducts = [
    {
        name: "Vintage Fade Tee",
        description: "Soft washed cotton graphic tee with a relaxed vintage fit and custom Luna Rivera artwork.",
        price: 34.99,
        category: "T-Shirts",
        artist: "Luna Rivera",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "White"],
        imageUrl: "/assets/products/tshirts/vintage-fade-tee.jpg",
        stock: 40
    },
    {
        name: "Brush Stroke Tee",
        description: "Lightweight everyday crewneck T-shirt featuring expressive brush stroke print by Kayo Beats.",
        price: 32.99,
        category: "T-Shirts",
        artist: "Kayo Beats",
        sizes: ["S", "M", "L", "XL"],
        colors: ["White", "Grey"],
        imageUrl: "/assets/products/tshirts/brush-stroke-tee.jpg",
        stock: 35
    },
    {
        name: "Minimal Line Tee",
        description: "Clean minimalist line-art T-shirt crafted from breathable combed cotton by Neon Drift.",
        price: 29.99,
        category: "T-Shirts",
        artist: "Neon Drift",
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: ["Black", "Olive"],
        imageUrl: "/assets/products/tshirts/minimal-line-tee.jpg",
        stock: 50
    },
    {
        name: "Color Block Tee",
        description: "Bold paneled streetwear T-shirt designed by Luna Rivera for standout casual layering.",
        price: 36.99,
        category: "T-Shirts",
        artist: "Luna Rivera",
        sizes: ["S", "M", "L"],
        colors: ["Red", "Navy", "White"],
        imageUrl: "/assets/products/tshirts/color-block-tee.jpg",
        stock: 25
    },
    {
        name: "Oversized Hoodie",
        description: "Heavyweight fleece-lined oversized hoodie with dropped shoulders and Neon Drift back print.",
        price: 64.99,
        category: "Hoodies",
        artist: "Neon Drift",
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: ["Grey", "Navy"],
        imageUrl: "/assets/products/hoodies/oversized-hoodie.jpg",
        stock: 30
    },
    {
        name: "Zip-Up Hoodie",
        description: "Full-zip midweight hoodie with front pockets and subtle Kayo Beats chest emblem.",
        price: 59.99,
        category: "Hoodies",
        artist: "Kayo Beats",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "Cream"],
        imageUrl: "/assets/products/hoodies/zip-up-hoodie.jpg",
        stock: 28
    },
    {
        name: "Tie-Dye Hoodie",
        description: "Custom hand-dyed pullover hoodie featuring vibrant Luna Rivera studio tones.",
        price: 69.99,
        category: "Hoodies",
        artist: "Luna Rivera",
        sizes: ["M", "L", "XL"],
        colors: ["Purple", "Teal"],
        imageUrl: "/assets/products/hoodies/tie-dye-hoodie.jpg",
        stock: 20
    },
    {
        name: "Graphic Hoodie",
        description: "Cozy brushed-fleece pullover hoodie showcasing Mira Sol signature illustration.",
        price: 62.99,
        category: "Hoodies",
        artist: "Mira Sol",
        sizes: ["S", "M", "L", "XL"],
        colors: ["White", "Black"],
        imageUrl: "/assets/products/hoodies/graphic-hoodie.jpg",
        stock: 32
    },
    {
        name: "Classic Snapback",
        description: "Structured six-panel snapback cap with flat brim and Neon Drift embroidered patch.",
        price: 24.99,
        category: "Hats",
        artist: "Neon Drift",
        sizes: ["One Size"],
        colors: ["Black", "White"],
        imageUrl: "/assets/products/hats/classic-snapback.jpg",
        stock: 45
    },
    {
        name: "Embroidered Cap",
        description: "Low-profile cotton twill cap finished with detailed Mira Sol front embroidery.",
        price: 26.99,
        category: "Hats",
        artist: "Mira Sol",
        sizes: ["One Size"],
        colors: ["Navy", "Olive"],
        imageUrl: "/assets/products/hats/embroidered-cap.jpg",
        stock: 38
    },
    {
        name: "Bucket Hat",
        description: "Packable wide-brim cotton bucket hat featuring Kayo Beats woven label.",
        price: 27.99,
        category: "Hats",
        artist: "Kayo Beats",
        sizes: ["One Size"],
        colors: ["Beige", "Black"],
        imageUrl: "/assets/products/hats/bucket-hat.jpg",
        stock: 30
    },
    {
        name: "Dad Hat",
        description: "Relaxed garment-washed dad hat with adjustable strap and Luna Rivera crest.",
        price: 22.99,
        category: "Hats",
        artist: "Luna Rivera",
        sizes: ["One Size"],
        colors: ["Washed Blue", "Black"],
        imageUrl: "/assets/products/hats/dad-hat.jpg",
        stock: 42
    }
];

async function seed() {
    let exitCode = 0;

    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in environment variables");
        }

        const rawUsername = process.env.ADMIN_USERNAME;
        const rawEmail = process.env.ADMIN_EMAIL;
        const rawPassword = process.env.ADMIN_PASSWORD;

        const adminUsername = typeof rawUsername === "string" ? rawUsername.trim() : "";
        const adminEmail = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
        const adminPassword = typeof rawPassword === "string" ? rawPassword : "";

        if (!adminUsername || !adminEmail || !adminPassword.trim()) {
            throw new Error(
                "ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in environment variables"
            );
        }

        await connectDB();

        const existingAdmin = await userModel.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log("Admin user already exists, skipping:", adminEmail);
        } else {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);

            await userModel.create({
                username: adminUsername,
                email: adminEmail,
                password: hashedPassword,
                role: "admin"
            });

            console.log("Created initial admin user:", adminEmail);
        }

        for (const product of sampleProducts) {
            const existingProduct = await productModel.findOne({ name: product.name });

            if (existingProduct) {
                console.log("Product already exists, skipping:", product.name);
            } else {
                await productModel.create(product);
                console.log("Created product:", product.name);
            }
        }

        console.log("Seed complete");
    } catch (error) {
        console.error("Seed failed:", error.message || error);
        exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        process.exit(exitCode);
    }
}

seed();
