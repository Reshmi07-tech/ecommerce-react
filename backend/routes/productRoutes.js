
const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET ALL PRODUCTS
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch products."
    });
  }
});

// ADD PRODUCT - ADMIN ONLY
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { name, description, price, category, image, stock } = req.body;

      if (
        !name?.trim() ||
        !description?.trim() ||
        !category?.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 1 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
      ) {
        return res.status(400).json({
          message: "Please provide valid product details."
        });
      }
const lastProduct = await Product.findOne().sort({ productId: -1 });

const nextProductId = lastProduct
  ? lastProduct.productId + 1
  : 1;

const product = await Product.create({
  productId: nextProductId,
  name,
  description,
  price: Number(price),
  category,
  image: image || "",
  stock: Number(stock)
});
      
      res.status(201).json({
        message: "Product added successfully!",
        product
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to add product."
      });
    }
  }
);

// UPDATE PRODUCT - ADMIN ONLY
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { name, description, price, category, image, stock } = req.body;

      if (
        !name?.trim() ||
        !description?.trim() ||
        !category?.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 1 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
      ) {
        return res.status(400).json({
          message: "Please provide valid product details."
        });
      }

      const product = await Product.findByIdAndUpdate(
        req.params.id,
        {
          name,
          description,
          price: Number(price),
          category,
          image: image || "",
          stock: Number(stock)
        },
        {
          returnDocument: "after",
          runValidators: true
        }
      );

      if (!product) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      res.status(200).json({
        message: "Product updated successfully!",
        product
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to update product."
      });
    }
  }
);

// DELETE PRODUCT - ADMIN ONLY
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const product = await Product.findByIdAndDelete(req.params.id);

      if (!product) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      res.status(200).json({
        message: "Product deleted successfully!"
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to delete product."
      });
    }
  }
);

module.exports = router;
