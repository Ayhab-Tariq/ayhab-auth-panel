import { Hono } from "hono";
import { authController } from "./auth.controller.js";

const authRoutes = new Hono();

authRoutes.get("google", authController.google);
authRoutes.get("google/callback", authController.googleCallback);
authRoutes.get("me", authController.me);
authRoutes.post("logout", authController.logout);

export { authRoutes };
