import { Router } from "express";
import { checkAuth } from "../../middleware/auth";
import { reportController } from "./report.controller";

const router = Router();

router.get("/", checkAuth(), reportController.getAllReports);
router.get("/:reportId", checkAuth(), reportController.getReportById);
router.post("/", checkAuth(), reportController.createReport);
router.patch("/:reportId", checkAuth("USER"), reportController.updateReport);
router.delete("/:reportId", checkAuth("USER"), reportController.deleteReport);

export const reportRoutes: Router = router;
