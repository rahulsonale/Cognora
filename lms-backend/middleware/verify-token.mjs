import { validateToken } from "../services/jwt-service.mjs";

export default async function verifyToken(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Authentication required. No token found.",
      });
    }

    const result = await validateToken(token);

    if (!result) {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    req.user = {
      ...result,
      token,
    };

    return next();
  } catch (error) {
    console.error("Token validation error:", error);

    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
}
