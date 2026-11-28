import mongoose from "mongoose";

let connectionPromise = null;

export async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGO_URI);
    }

    try {
        await connectionPromise;
    } catch (error) {
        connectionPromise = null;
        throw error;
    }
}
