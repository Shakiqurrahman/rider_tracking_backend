import { Router } from "express";
import status from "http-status";
import { Role } from "../../constants/role";
import { checkAuth } from "../../middleware/auth";
import { reportController } from "./auth.controller";

import type { Models } from "../../prisma/contract";

type Role = Models.public_User["role"];

const router = Router();

router.post("/register", reportController.registerUser);
router.post("/login", reportController.loginUser);
router.post("/refresh-token", reportController.refreshAccessToken);
router.post("/logout", reportController.logoutUser);
router.post("/logout-all", reportController.logoutAllSessions);
router.get("/test-auth", checkAuth(Role.ADMIN), (req, res) => {
    res.status(status.OK).json({
        success: true,
        message: "Auth middleware works.",
        data: req.user,
    });
});

export const authRoutes: Router = router;
