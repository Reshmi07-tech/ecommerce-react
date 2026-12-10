
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Checkout() {
  const navigate = useNavigate();

  const { cartItems, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    pincode: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (cartItems.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setMessage("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      setMessage("Enter a valid 6-digit pincode.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5001/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            items: cartItems.map((item) => ({
              productId: item.id,
              quantity: item.quantity
            })),
            shippingAddress: formData
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order placement failed.");
      }

      clearCart();

      navigate("/order-success", {
        state: { order: data.order }
      });

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Your cart is empty 🛒</h2>
        <Link to="/products">Explore Products</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <p>ALMOST THERE!</p>
        <h1>Checkout</h1>
        <span>Enter your delivery details to place your order.</span>
      </div>

      <div className="checkout-content">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Shipping Information</h2>

          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            maxLength="80"
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="10-digit mobile number"
            value={formData.phone}
            onChange={handleChange}
            maxLength="10"
            required
          />

          <label>Full Address</label>
          <textarea
            name="address"
            placeholder="House number, street, area"
            value={formData.address}
            onChange={handleChange}
            maxLength="300"
            required
          />

          <label>City</label>
          <input
            type="text"
            name="city"
            placeholder="Enter your city"
            value={formData.city}
            onChange={handleChange}
            maxLength="80"
            required
          />

          <label>Pincode</label>
          <input
            type="text"
            name="pincode"
            placeholder="6-digit pincode"
            value={formData.pincode}
            onChange={handleChange}
            maxLength="6"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Placing Order..." : "Place Order →"}
          </button>

          {message && (
            <p className="checkout-message">{message}</p>
          )}
        </form>

        <div className="checkout-summary">
          <h2>Order Summary</h2>

          {cartItems.map((item) => (
            <div className="checkout-item" key={item.id}>
              <span>
                {item.emoji} {item.name} × {item.quantity}
              </span>
              <strong>
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}

          <div className="checkout-total">
            <span>Total Amount</span>
            <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
          </div>

          <p className="checkout-delivery">
            ✓ Free Delivery
          </p>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
