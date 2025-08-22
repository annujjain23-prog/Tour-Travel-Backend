import express from "express";
import { protect, adminOnly } from "../middleware/authmiddleware";

const adminRouter = express.Router();

// Protected Admin Dashboard
adminRouter.get("/dashboard", protect, adminOnly, (req, res) => {
  res.json({ message: "Welcome Admin", user: req.user });
});

export default adminRouter;
