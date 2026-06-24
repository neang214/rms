import express from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import * as orderController from "./order.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("admin", "cashier", "kiosk"),
  orderController.createOrder,
);

router.patch("/:id/details", authenticate, authorize("admin", "cashier", "kiosk"), orderController.updateOrderDetails);
router.get("/table/:tableId", authenticate, authorize("admin", "cashier", "kiosk"), orderController.getActiveOrderByTable);

router.get(
  "/history",
  authenticate,
  authorize("admin", "cashier"),
  orderController.getOrderHistory,
);

router.get(
  "/unconfirmed",
  authenticate,
  authorize("cashier", "admin"),
  orderController.getUnconfirmedOrders,
);

router.get(
  "/",
  authenticate,
  authorize("cashier", "admin"),
  orderController.getAllOrders,
);
router.get(
  "/:id",
  authenticate,
  authorize("cashier", "admin"),
  orderController.getOrderById,
);
router.patch(
  "/:id/status",
  authenticate,
  authorize("cashier"),
  orderController.updateOrderStatus,
);
router.patch(
  "/:id/confirm",
  authenticate,
  authorize("cashier", "admin"),
  orderController.confirmOrder,
);
router.delete(
  "/:id",
  authenticate,
  authorize("cashier", "admin"),
  orderController.deleteOrder,
);

export default router;
