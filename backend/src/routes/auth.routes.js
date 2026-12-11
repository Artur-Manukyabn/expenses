import { Router } from "express";
import { login, me, signup } from "../controllers/auth.controller.js";
import { requireFields, validateCredentials } from "../middleware/validate.js";

const router = Router();
router.post("/login", validateCredentials, login);
router.post("/signup", requireFields(["name"]), validateCredentials, signup);
router.get("/me", me);
router.get("/me/:id", me);
export default router;
