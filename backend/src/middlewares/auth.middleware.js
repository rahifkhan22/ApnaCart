import jwt from "jsonwebtoken";

function authMiddleware(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Not authenticated"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            _id: decoded._id,
            role: decoded.role
        };
    } catch (error) {
        return res.status(401).json({
            message: "Token invalid or expired"
        });
    }

    next();
}

export default authMiddleware;
