import { Router } from "express";
import { reportController } from "./report.controller";

const router = Router();

router.get("/", reportController.getAllReports);
router.post("/", reportController.createReport);
router.patch("/:reportId", reportController.updateReport);
router.delete("/:reportId", reportController.deleteReport);

export const reportRoutes: Router = router;