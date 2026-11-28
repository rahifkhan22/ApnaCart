import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        artist: {
            type: String,
            required: true,
            trim: true
        },
        sizes: {
            type: [String],
            required: true,
            validate: {
                validator: function (sizes) {
                    return sizes.length > 0;
                },
                message: "At least one size is required"
            }
        },
        colors: {
            type: [String],
            required: true,
            validate: {
                validator: function (colors) {
                    return colors.length > 0;
                },
                message: "At least one color is required"
            }
        },
        imageUrl: {
            type: String,
            required: true
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        }
    },
    { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
