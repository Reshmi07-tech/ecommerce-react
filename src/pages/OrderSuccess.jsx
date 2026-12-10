
import { Link, useLocation } from "react-router-dom";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="order-success-page">
        <div className="order-success-card">
          <h2>No recent order found.</h2>
          <Link to="/products">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-page">
      <div className="order-success-card">

        <div className="success-icon">✓</div>

        <p className="success-label">ORDER CONFIRMED</p>

        <h1>Thank You!</h1>

        <h2>Your order has been placed successfully.</h2>

        <p className="success-description">
          Thank you for shopping with ShopEase.
          Your order is now being processed.
        </p>

        <div className="order-details">
          <p>
            <strong>Order ID:</strong> {order._id}
          </p>

          <p>
            <strong>Order Status:</strong> {order.status}
          </p>

          <p>
            <strong>Total Amount:</strong>{" "}
            ₹{order.totalAmount?.toLocaleString("en-IN")}
          </p>
        </div>

        <Link to="/products" className="success-button">
          Continue Shopping →
        </Link>

      </div>
    </div>
  );
}

export default OrderSuccess;
