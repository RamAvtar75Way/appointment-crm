import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
    standardHeaders: "draft-7", // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
    message: "Too many requests from this IP, please try again later.",
    skip: (req) => {
        // Skip rate limiting for development if needed, or for specific trusted IPs
        return env.NODE_ENV === "development";
    }
});
