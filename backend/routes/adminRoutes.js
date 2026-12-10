
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET ALL ORDERS
router.get("/orders", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Unable to fetch orders." });
  }
});

// UPDATE ORDER STATUS
router.patch(
  "/orders/:id/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { status } = req.body;

      const validStatuses = [
        "Placed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid order status." });
      }

      const order = await Order.findOneAndUpdate(
        { _id: req.params.id, status: { $ne: "Cancelled" } },
        { $set: { status } },
        { new: true, runValidators: true }
      );

      if (!order) {
        const existingOrder = await Order.findById(req.params.id);

        if (!existingOrder) {
          return res.status(404).json({ message: "Order not found." });
        }

        if (existingOrder.status === "Cancelled") {
          return res.status(400).json({
            message: "This order is already cancelled."
          });
        }
      }

      if (status === "Cancelled") {
        for (const item of order.items) {
          await Product.updateOne(
            { productId: item.productId },
            { $inc: { stock: item.quantity } }
          );
        }
      }

      res.status(200).json({
        message: status === "Cancelled"
          ? "Order cancelled and stock restored!"
          : "Order status updated successfully!",
        order
      });
    } catch (error) {
      console.error("Update Status Error:", error.message);
      res.status(500).json({ message: "Unable to update order status." });
    }
  }
);

module.exports = router;
