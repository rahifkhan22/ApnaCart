import mongoose from "mongoose";

let connectionPromise = null;

export async function connectDB() {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("Missing MONGODB_URI or MONGO_URI");
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (mongoose.connection.readyState === 2 && connectionPromise) {
        return connectionPromise;
    }

    if (!connectionPromise) {
        mongoose.set("strictQuery", true);
        connectionPromise = mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize: 10,
        });
    }

    try {
        await connectionPromise;
        return mongoose.connection;
    } catch (error) {
        connectionPromise = null;
        throw error;
    }
}
