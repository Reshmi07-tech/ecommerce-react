
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [cancelingId, setCancelingId] = useState("");

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5001/api/orders/my-orders",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders.");
      }

      setOrders(data.orders || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    try {
      setCancelingId(orderId);
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5001/api/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel order.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? data.order : order
        )
      );

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setCancelingId("");
    }
  };

  if (loading) {
    return (
      <div className="my-orders-page">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="my-orders-header">
        <p>YOUR SHOPPING HISTORY</p>
        <h1>My Orders 📦</h1>
        <span>Track and view your previous purchases.</span>
      </div>

      {message && (
        <p className="orders-message">{message}</p>
      )}

      {orders.length === 0 ? (
        <div className="no-orders">
          <h2>No orders yet!</h2>
          <p>Your placed orders will appear here.</p>
          <Link to="/products">Explore Products →</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <span>ORDER ID</span>
                  <h3>{order._id}</h3>
                </div>

                <span
                  className={`order-status ${order.status.toLowerCase()}`}
                >
                  {order.status}
                </span>
              </div>

              <p className="order-date">
                Ordered on:{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </p>

              <div className="order-products">
                {order.items.map((item, index) => (
                  <div className="order-product" key={index}>
                    <span>
                      {item.name} × {item.quantity}
                    </span>

                    <strong>
                      ₹
                      {(item.price * item.quantity).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <span>Total Amount</span>
                <strong>
                  ₹{order.totalAmount.toLocaleString("en-IN")}
                </strong>
              </div>

              <Link
                to={`/order-details/${order._id}`}
                className="view-order-button"
              >
                View Order Details →
              </Link>

              {["Placed", "Processing"].includes(order.status) && (
                <button
                  className="cancel-order-button"
                  onClick={() => handleCancelOrder(order._id)}
                  disabled={cancelingId === order._id}
                >
                  {cancelingId === order._id
                    ? "Cancelling..."
                    : "Cancel Order"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
