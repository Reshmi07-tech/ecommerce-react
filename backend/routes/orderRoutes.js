
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

// PLACE A NEW ORDER
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    const requiredFields = ["fullName", "phone", "address", "city", "pincode"];

    const missingField = requiredFields.some(
      (field) =>
        typeof shippingAddress?.[field] !== "string" ||
        !shippingAddress[field].trim()
    );

    if (missingField) {
      return res.status(400).json({
        message: "Please provide complete shipping details."
      });
    }

    const orderItems = [];

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity."
        });
      }

      const product = await Product.findOne({ productId });

      if (!product) {
        return res.status(400).json({
          message: `Product ID ${productId} not found.`
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available stock: ${product.stock}`
        });
      }

      orderItems.push({
        productId: product.productId,
        name: product.name,
        price: product.price,
        quantity
      });
    }

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.userId,
      items: orderItems,
      totalAmount,
      shippingAddress
    });

    for (const item of orderItems) {
      await Product.updateOne(
        { productId: item.productId },
        { $inc: { stock: -item.quantity } }
      );
    }

    res.status(201).json({
      message: "Order placed successfully!",
      order
    });
  } catch (error) {
    console.error("Order Error:", error.message);
    res.status(500).json({
      message: "Unable to place your order."
    });
  }
});

// GET LOGGED-IN USER'S ORDERS
router.get("/my-orders", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch orders."
    });
  }
});

// CUSTOMER CANCEL OWN ORDER
router.patch("/:id/cancel", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
        status: { $in: ["Placed", "Processing"] }
      },
      { $set: { status: "Cancelled" } },
      { new: true, runValidators: true }
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        _id: req.params.id,
        user: req.userId
      });

      if (!existingOrder) {
        return res.status(404).json({
          message: "Order not found."
        });
      }

      return res.status(400).json({
        message: `This order cannot be cancelled. Current status: ${existingOrder.status}`
      });
    }

    // RESTORE STOCK
    for (const item of order.items) {
      await Product.updateOne(
        { productId: item.productId },
        { $inc: { stock: item.quantity } }
      );
    }

    res.status(200).json({
      message: "Order cancelled and stock restored successfully!",
      order
    });
  } catch (error) {
    console.error("Customer Cancel Error:", error.message);
    res.status(500).json({
      message: "Unable to cancel order."
    });
  }
});

// GET INDIVIDUAL ORDER DETAILS
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    res.status(200).json({ order });
  } catch (error) {
    console.error("Order Details Error:", error.message);
    res.status(400).json({
      message: "Unable to fetch order details."
    });
  }
});

module.exports = router;
