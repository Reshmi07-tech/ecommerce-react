
import React, { useEffect, useState } from "react";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
const [stockFilter, setStockFilter] = useState("All");

const [categoryFilter, setCategoryFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [productLoading, setProductLoading] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statusUpdates, setStatusUpdates] = useState({});
  const [updatingId, setUpdatingId] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const initialForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "100"
  };

  const [form, setForm] = useState(initialForm);

  const token = localStorage.getItem("token");
  const LOW_STOCK_LIMIT = 10;

  const statuses = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  // FETCH ORDERS
  const fetchOrders = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/admin/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/products",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch products");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setProductLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  // DASHBOARD STATISTICS
  const totalOrderValue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (total, order) =>
        total + Number(order.totalAmount || 0),
      0
    );

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "Placed" ||
      order.status === "Processing"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  // STOCK STATISTICS
  const totalProducts = products.length;

  const lowStockProducts = products.filter(
    (product) => Number(product.stock) <= LOW_STOCK_LIMIT
  );

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) === 0
  );
  const filteredProducts = products.filter((product) => {
  const matchesSearch = product.name
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesCategory =
    categoryFilter === "All" || product.category === categoryFilter;

  const stock = Number(product.stock || 0);

  const matchesStock =
    stockFilter === "All" ||
    (stockFilter === "Low Stock" && stock > 0 && stock <= LOW_STOCK_LIMIT) ||
    (stockFilter === "Out of Stock" && stock === 0) ||
    (stockFilter === "In Stock" && stock > LOW_STOCK_LIMIT);

  return matchesSearch && matchesCategory && matchesStock;
});

  // UPDATE ORDER STATUS
  const updateOrderStatus = async (orderId) => {
    try {
      setUpdatingId(orderId);
      setMessage("");
      setError("");

      const response = await fetch(
        `http://localhost:5001/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: statusUpdates[orderId]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? { ...order, status: data.order.status }
            : order
        )
      );

      setMessage("Order status updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId("");
    }
  };

  // FORM INPUT CHANGE
  const handleFormChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE PRODUCT
  const handleProductSubmit = async (e) => {
    e.preventDefault();

    try {
      setSavingProduct(true);
      setError("");
      setMessage("");

      const url = editingId
        ? `http://localhost:5001/api/products/${editingId}`
        : "http://localhost:5001/api/products";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product save failed");
      }

      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      setForm(initialForm);
      setEditingId(null);

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  // EDIT PRODUCT
  const handleEditProduct = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image || "",
      stock: String(product.stock)
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `http://localhost:5001/api/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product delete failed");
      }

      setMessage("Product deleted successfully!");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>
      <p>Welcome to ShopEase Admin Panel</p>

      {message && (
        <p className="admin-success-message">{message}</p>
      )}

      {error && (
        <p className="admin-error-message">{error}</p>
      )}

      {/* STATISTICS */}
      <div className="admin-stats-grid">

        <div className="admin-card">
          <h3>Total Orders</h3>
          <h2>{orders.length}</h2>
        </div>

        <div className="admin-card">
          <h3>Total Order Value</h3>
          <h2>₹{totalOrderValue.toLocaleString("en-IN")}</h2>
        </div>

        <div className="admin-card">
          <h3>Pending Orders</h3>
          <h2>{pendingOrders}</h2>
        </div>

        <div className="admin-card">
          <h3>Delivered Orders</h3>
          <h2>{deliveredOrders}</h2>
        </div>

        <div className="admin-card">
          <h3>Cancelled Orders</h3>
          <h2>{cancelledOrders}</h2>
        </div>

        <div className="admin-card">
          <h3>Total Products</h3>
          <h2>{totalProducts}</h2>
        </div>

        <div className="admin-card">
          <h3>Low Stock Products</h3>
          <h2>{lowStockProducts.length}</h2>
        </div>

      </div>

      {/* LOW STOCK ALERT */}
      <section className="admin-low-stock-section">

        <h2>⚠️ Inventory Alerts</h2>

        {productLoading ? (
          <p>Checking product stock...</p>
        ) : lowStockProducts.length === 0 ? (
          <p>All products have sufficient stock!</p>
        ) : (
          <>
            <p>
              {lowStockProducts.length} product(s) need stock attention.
            </p>

            {outOfStockProducts.length > 0 && (
              <p>
                Out of stock: {outOfStockProducts.length} product(s)
              </p>
            )}

            <div className="admin-low-stock-list">
              {lowStockProducts.map((product) => (
                <div
                  className="admin-low-stock-card"
                  key={product._id}
                >
                  <div>
                    <h3>{product.name}</h3>
                    <p>Category: {product.category}</p>
                    <p>Product ID: {product.productId}</p>
                  </div>

                  <span
                    className={
                      Number(product.stock) === 0
                        ? "stock-badge out-of-stock"
                        : "stock-badge low-stock"
                    }
                  >
                    {Number(product.stock) === 0
                      ? "Out of Stock"
                      : `Only ${product.stock} left`}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleEditProduct(product)}
                  >
                    Update Stock
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

      </section>

      {/* PRODUCT MANAGEMENT */}
      <section className="admin-product-section">

        <h2>Product Management</h2>
        <div className="product-filters">

  <input
    type="text"
    placeholder="Search products..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
  >
    <option value="All">All Categories</option>
    {[...new Set(products.map((product) => product.category))].map(
      (category) => (
        <option key={category} value={category}>
          {category}
        </option>
      )
    )}
  </select>

  <select
    value={stockFilter}
    onChange={(e) => setStockFilter(e.target.value)}
  >
    <option value="All">All Stock</option>
    <option value="In Stock">In Stock</option>
    <option value="Low Stock">Low Stock</option>
    <option value="Out of Stock">Out of Stock</option>
  </select>

</div>
        <p>Add, edit, update prices and manage your products.</p>

        <form
          className="admin-product-form"
          onSubmit={handleProductSubmit}
        >
          <h3>
            {editingId ? "Edit Product" : "Add New Product"}
          </h3>

          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleFormChange}
            required
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleFormChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Product Price"
            value={form.price}
            onChange={handleFormChange}
            min="1"
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category (Electronics, Fashion...)"
            value={form.category}
            onChange={handleFormChange}
            required
          />

          <input
            type="text"
            name="image"
            placeholder="Product Image URL (Optional)"
            value={form.image}
            onChange={handleFormChange}
          />

          <input
            type="number"
            name="stock"
            placeholder="Available Stock"
            value={form.stock}
            onChange={handleFormChange}
            min="0"
            required
          />

          <button type="submit" disabled={savingProduct}>
            {savingProduct
              ? "Saving..."
              : editingId
              ? "Update Product"
              : "Add Product"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <h3>All Products ({products.length})</h3>

        {productLoading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <div className="admin-product-list">
            {filteredProducts.map((product) => (
              <div
                className="admin-product-card"
                key={product._id}
              >
                <h3>{product.name}</h3>

                <p>Product ID: {product.productId}</p>
                <p>Category: {product.category}</p>
                <p>
                  Price: ₹{product.price.toLocaleString("en-IN")}
                </p>

                <p>
                  Stock:{" "}
                  <strong
                    className={
                      Number(product.stock) <= LOW_STOCK_LIMIT
                        ? "low-stock-text"
                        : "normal-stock-text"
                    }
                  >
                    {product.stock}
                  </strong>
                </p>

                <button
                  type="button"
                  onClick={() => handleEditProduct(product)}
                >
                  Edit Product
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteProduct(product._id)}
                >
                  Delete Product
                </button>
              </div>
            ))}
          </div>
        )}

      </section>

      {/* CUSTOMER ORDERS */}
      <h2>Customer Orders</h2>

      {loading && <p>Loading orders...</p>}

      {!loading && orders.length === 0 && (
        <p>No orders found.</p>
      )}

      {orders.map((order) => (
        <div className="admin-order-card" key={order._id}>
          <h3>Order #{order._id}</h3>

          <p>
            <strong>Customer:</strong>{" "}
            {order.user?.name || "Unknown"}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {order.user?.email || "N/A"}
          </p>

          <p>
            <strong>Current Status:</strong>{" "}
            {order.status}
          </p>

          <p>
            <strong>Total:</strong> ₹
            {Number(order.totalAmount || 0).toLocaleString("en-IN")}
          </p>

          <p>
            <strong>Date:</strong>{" "}
            {new Date(order.createdAt).toLocaleDateString()}
          </p>

          <label>Update Order Status</label>

          <select
            value={statusUpdates[order._id] ?? order.status}
            onChange={(e) =>
              setStatusUpdates((previous) => ({
                ...previous,
                [order._id]: e.target.value
              }))
            }
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={
              updatingId === order._id ||
              (statusUpdates[order._id] ?? order.status) === order.status
            }
            onClick={() => updateOrderStatus(order._id)}
          >
            {updatingId === order._id
              ? "Updating..."
              : "Update Status"}
          </button>
        </div>
      ))}

    </div>
  );
}

export default AdminDashboard;
