import type { Context } from "hono";

export const authController = {
  google: (c: Context) => {
    return c.text("google api");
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
