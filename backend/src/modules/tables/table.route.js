import express from "express";
import { authorize } from "../../middleware/authorize.js";
import { authenticate } from "../../middleware/authenticate.js";
import * as tableController from "./table.controller.js";

const router = express.Router();

router.get("/", authenticate, tableController.getAllTables);

router.get(
    "/admin/all",
    authenticate,
    authorize("admin"),
    tableController.getAllTablesAdmin,
);


router.post("/", authenticate, authorize("admin"), tableController.createTable);
router.put(
    "/:id",
    authenticate,
    authorize("admin"),
    tableController.updateTable,
);
router.patch(
    "/:id/toggle",
    authenticate,
    authorize("cashier"),
    tableController.updateTableStatus,
);

router.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    tableController.deleteTable,
);

export default router;
