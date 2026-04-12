import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { v1Router } from "./routes/v1.routes.js";

const app = new Hono();

app.route("/", v1Router);

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
