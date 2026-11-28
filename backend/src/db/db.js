import mongoose from "mongoose";

let connectionPromise = null;

export async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectionPromise) {
        const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
        connectionPromise = mongoose.connect(mongoUri);
    }

    try {
        await connectionPromise;
    } catch (error) {
        connectionPromise = null;
        throw error;
    }
}
