
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const statuses = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered"
  ];

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `http://localhost:5001/api/orders/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch order."
          );
        }

        setOrder(data.order);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="order-details-page">
        Loading order details...
      </div>
    );
  }

  if (message || !order) {
    return (
      <div className="order-details-page">
        <h2>{message || "Order not found."}</h2>
        <Link to="/my-orders">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStatus = statuses.indexOf(order.status);

  return (
    <div className="order-details-page">
      <div className="order-details-header">
        <p>YOUR PURCHASE</p>
        <h1>Order Details 📦</h1>
        <span>
          View your order and delivery information.
        </span>
      </div>

      <div className="order-details-card">
        <div className="details-top">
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

        <h2 className="tracking-title">
          Order Tracking
        </h2>

        {order.status === "Cancelled" ? (
          <p className="cancelled-status">
            This order has been cancelled.
          </p>
        ) : (
          <div className="tracking-timeline">
            {statuses.map((status, index) => (
              <div
                className={`tracking-step ${
                  currentStatus >= index ? "completed" : ""
                }`}
                key={status}
              >
                <div className="tracking-circle">
                  {currentStatus >= index
                    ? "✓"
                    : index + 1}
                </div>

                <span>{status}</span>
              </div>
            ))}
          </div>
        )}

        <h2 className="tracking-title">
          Ordered Products
        </h2>

        <div className="details-products">
          {order.items.map((item, index) => (
            <div className="details-product" key={index}>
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

        <div className="details-total">
          <span>Total Amount</span>
          <strong>
            ₹{order.totalAmount.toLocaleString("en-IN")}
          </strong>
        </div>

        <h2 className="tracking-title">
          Delivery Address
        </h2>

        <div className="delivery-address">
          <h3>{order.shippingAddress.fullName}</h3>
          <p>{order.shippingAddress.address}</p>
          <p>
            {order.shippingAddress.city} -{" "}
            {order.shippingAddress.pincode}
          </p>
          <p>
            Mobile: {order.shippingAddress.phone}
          </p>
        </div>

        <Link
          to="/my-orders"
          className="back-orders-button"
        >
          ← Back to My Orders
        </Link>
      </div>
    </div>
  );
}

export default OrderDetails;
