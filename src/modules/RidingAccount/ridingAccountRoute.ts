import { Router } from "express";
import { checkAuth } from "../../middleware/auth";
import { ridingAccountController } from "./ridingAccount.controller";

const router = Router();

router.get(
  "/",
  checkAuth("ADMIN"),
  ridingAccountController.getAllRidingAccounts,
);
router.get(
  "/:id",
  checkAuth("ADMIN"),
  ridingAccountController.getRidingAccountById,
);
router.post(
  "/",
  checkAuth("ADMIN"),
  ridingAccountController.createRidingAccount,
);

router.put(
  "/:id",
  checkAuth("ADMIN"),
  ridingAccountController.updateRidingAccount,
);

router.delete(
  "/:id",
  checkAuth("ADMIN"),
  ridingAccountController.deleteRidingAccount,
);

export const ridingAccountRoutes: Router = router;
