import { Router } from "express";
import { checkAuth } from "../../middleware/auth";
import { riderService } from "./rider.service";
import { riderController } from "./rider.controller";

const router = Router();

router.get("/", checkAuth(), riderController.getAllRiders);
router.post("/", checkAuth(), riderController.createRider);


export const riderRoutes: Router = router;