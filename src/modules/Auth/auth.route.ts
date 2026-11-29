import { Router } from "express";
import { reportController } from "./auth.controller";

const router = Router();

router.post("/register", reportController.registerUser);
router.post("/login", reportController.loginUser);
router.post("/refresh-token", reportController.refreshAccessToken);
router.post("/logout", reportController.logoutUser);
router.post("/logout-all", reportController.logoutAllSessions);

export const authRoutes: Router = router;
