import "dotenv/config";
import app from "./src/app.js";
import { connectDB } from "./src/db/db.js";

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing");
    process.exit(1);
}

if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing");
    process.exit(1);
}

if (process.env.NODE_ENV !== "production") {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log("Server running on http://localhost:" + PORT);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

export default async function handler(req, res) {
    await connectDB();
    return app(req, res);
}
