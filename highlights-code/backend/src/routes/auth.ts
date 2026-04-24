import { Router, type IRouter } from "express";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "highlights2024";

router.post("/auth/login", (req, res): void => {
  const { password } = req.body as { password?: string };
  if (!password || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }
  res.cookie("admin_auth", "true", {
    signed: true,
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "lax",
  });
  res.json({ success: true });
});

router.post("/auth/logout", (_req, res): void => {
  res.clearCookie("admin_auth");
  res.json({ success: true });
});

router.get("/auth/me", (req, res): void => {
  const isAuth = req.signedCookies?.admin_auth === "true";
  res.json({ authenticated: isAuth });
});

export default router;
