import type { Context } from "hono";
import "dotenv/config";

export const authController = {
  google: (c: Context) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const redirectUri = "http://localhost:3000/auth/google/callback";
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=email%20profile`;

    return c.redirect(googleAuthUrl);
  },

  googleCallback: (c: Context) => {
    return c.text("google callback api");
  },

  me: (c: Context) => {
    return c.text("me api");
  },

  logout: (c: Context) => {
    return c.text("Logout api");
  },
};
