import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
    allowedOrigins.push("http://localhost:5173");
}

function isAllowedOrigin(origin) {
    return allowedOrigins.some((allowed) => {
        if (allowed === "*") {
            return true;
        }

        if (allowed.startsWith("https://*.")) {
            return origin.startsWith("https://") && origin.endsWith(allowed.slice("https://*".length));
        }

        return allowed === origin;
    });
}

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || isAllowedOrigin(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());

const healthResponse = (req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        message: "ApnaCart backend is running",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
};

app.get("/", healthResponse);
app.get("/health", healthResponse);

app.use("/api/users", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

export default app;
