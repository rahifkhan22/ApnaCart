import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/db/db.js";
import productModel from "../src/models/product.model.js";

// Narrowly targeted, idempotent image path mapping for existing seeded products.
// Only updates `imageUrl` by product `name`; never deletes, recreates, or alters stock/prices.
const productImageMap = [
    { name: "Vintage Fade Tee", imageUrl: "/assets/products/tshirts/vintage-fade-tee.jpg" },
    { name: "Brush Stroke Tee", imageUrl: "/assets/products/tshirts/brush-stroke-tee.jpg" },
    { name: "Minimal Line Tee", imageUrl: "/assets/products/tshirts/minimal-line-tee.jpg" },
    { name: "Color Block Tee", imageUrl: "/assets/products/tshirts/color-block-tee.jpg" },
    { name: "Oversized Hoodie", imageUrl: "/assets/products/hoodies/oversized-hoodie.jpg" },
    { name: "Zip-Up Hoodie", imageUrl: "/assets/products/hoodies/zip-up-hoodie.jpg" },
    { name: "Tie-Dye Hoodie", imageUrl: "/assets/products/hoodies/tie-dye-hoodie.jpg" },
    { name: "Graphic Hoodie", imageUrl: "/assets/products/hoodies/graphic-hoodie.jpg" },
    { name: "Classic Snapback", imageUrl: "/assets/products/hats/classic-snapback.jpg" },
    { name: "Embroidered Cap", imageUrl: "/assets/products/hats/embroidered-cap.jpg" },
    { name: "Bucket Hat", imageUrl: "/assets/products/hats/bucket-hat.jpg" },
    { name: "Dad Hat", imageUrl: "/assets/products/hats/dad-hat.jpg" }
];

async function updateProductImages() {
    let exitCode = 0;

    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in environment variables");
        }

        await connectDB();

        let matchedCount = 0;
        let modifiedCount = 0;

        for (const item of productImageMap) {
            const result = await productModel.updateOne(
                { name: item.name },
                { $set: { imageUrl: item.imageUrl } }
            );

            if (result.matchedCount > 0) {
                matchedCount += result.matchedCount;
                modifiedCount += result.modifiedCount;
                console.log(
                    result.modifiedCount > 0
                        ? `Updated imageUrl for: ${item.name} -> ${item.imageUrl}`
                        : `Already up to date: ${item.name}`
                );
            } else {
                console.log(`Product not found in database (skipped): ${item.name}`);
            }
        }

        console.log(`Image update complete. Matched: ${matchedCount}, Modified: ${modifiedCount}`);
    } catch (error) {
        console.error("Image update failed:", error.message || error);
        exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        process.exit(exitCode);
    }
}

updateProductImages();
