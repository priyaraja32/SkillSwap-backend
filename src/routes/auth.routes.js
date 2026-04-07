import express from "express";
import { register, login, resetPassword } from "../controllers/auth.controller.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  registerValidator,
  loginValidator
} from "../validators/auth.Validator.js";

const router = express.Router();

// Register
router.post(
  "/register",
  registerValidator,
  validateRequest,
  register
);
// Login
router.post(
  "/login",
  loginValidator,
  validateRequest,
  login
);
// Reset Password
router.post("/reset-password", resetPassword);

export default router;