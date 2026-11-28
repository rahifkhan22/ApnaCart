import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId
                },
                name: {
                    type: String
                },
                imageUrl: {
                    type: String
                },
                price: {
                    type: Number
                },
                size: {
                    type: String
                },
                color: {
                    type: String
                },
                quantity: {
                    type: Number
                }
            }
        ],
        totalAmount: {
            type: Number
        },
        status: {
            type: String,
            enum: ["Processing", "Shipped"],
            default: "Processing"
        }
    },
    { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
