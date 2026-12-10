
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  {
    productId: 1,
    name: "Premium Headphones",
    description: "High-quality premium headphones.",
    price: 1999,
    category: "Electronics",
    image: "",
    stock: 100
  },
  {
    productId: 2,
    name: "Smart Watch",
    description: "Modern smartwatch with smart features.",
    price: 2499,
    category: "Electronics",
    image: "",
    stock: 100
  },
  {
    productId: 3,
    name: "Running Shoes",
    description: "Comfortable shoes for everyday running.",
    price: 1499,
    category: "Fashion",
    image: "",
    stock: 100
  },
  {
    productId: 4,
    name: "Classic Backpack",
    description: "Stylish backpack for everyday use.",
    price: 999,
    category: "Fashion",
    image: "",
    stock: 100
  },
  {
    productId: 5,
    name: "Wireless Speaker",
    description: "Portable wireless speaker.",
    price: 1799,
    category: "Electronics",
    image: "",
    stock: 100
  },
  {
    productId: 6,
    name: "Premium Sunglasses",
    description: "Premium stylish sunglasses.",
    price: 799,
    category: "Accessories",
    image: "",
    stock: 100
  },
  {
    productId: 7,
    name: "Smart Phone",
    description: "Modern smartphone.",
    price: 14999,
    category: "Electronics",
    image: "",
    stock: 100
  },
  {
    productId: 8,
    name: "Wrist Watch",
    description: "Classic wrist watch.",
    price: 1299,
    category: "Accessories",
    image: "",
    stock: 100
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const product of products) {
      await Product.updateOne(
        { productId: product.productId },
        { $setOnInsert: product },
        { upsert: true }
      );
    }

    console.log("8 ShopEase products seeded successfully!");
  } catch (error) {
    console.error("Seed Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
