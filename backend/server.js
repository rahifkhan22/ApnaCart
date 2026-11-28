import "dotenv/config";
import app from "./src/app.js";
import { connectDB } from "./src/db/db.js";

const isServerless = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

function getMongoUri() {
    return process.env.MONGODB_URI || process.env.MONGO_URI;
}

function missingEnvVars() {
    const missing = [];

    if (!process.env.JWT_SECRET) {
        missing.push("JWT_SECRET");
    }

    if (!getMongoUri()) {
        missing.push("MONGODB_URI or MONGO_URI");
    }

    return missing;
}

function sendJson(res, statusCode, payload) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
}

if (!isServerless) {
    const missing = missingEnvVars();

    if (missing.length > 0) {
        console.error(`Missing required env vars: ${missing.join(", ")}`);
        process.exit(1);
    }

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
    const pathname = new URL(req.url || "/", "http://localhost").pathname.replace(/\/+$/, "") || "/";

    if (pathname === "/" || pathname === "/health") {
        return app(req, res);
    }

    const missing = missingEnvVars();

    if (missing.length > 0) {
        return sendJson(res, 500, {
            success: false,
            message: `Missing required env vars: ${missing.join(", ")}`
        });
    }

    try {
        await connectDB();
    } catch (error) {
        console.error("Failed to connect to MongoDB:", error);
        return sendJson(res, 500, {
            success: false,
            message: "Database connection failed"
        });
    }

    return app(req, res);
}
