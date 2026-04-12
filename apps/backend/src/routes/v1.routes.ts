import { Hono } from "hono";
import { authRoutes } from "../modules/adminAuth/auth.routes.js";

const v1Router = new Hono().basePath("/api/v1/");

v1Router.route("admin-auth/", authRoutes);

export { v1Router };
