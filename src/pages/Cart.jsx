
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal
  } = useCart();

  return (
    <div className="cart-page">
      <div className="cart-header">
        <p>YOUR SHOPPING BAG</p>
        <h1>My Cart 🛒</h1>
        <span>Review your favourite products before checkout.</span>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">🛍️</div>
          <h2>Your cart is empty!</h2>
          <p>Looks like you haven't added anything yet.</p>

          <Link to="/products" className="continue-shopping">
            Explore Products →
          </Link>
        </div>
      ) : (
        <div className="cart-content">

          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.id}>

                <div className="cart-item-image">
                  {item.emoji}
                </div>

                <div className="cart-item-details">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>

                  <strong>
                    ₹{item.price.toLocaleString("en-IN")}
                  </strong>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-actions">
                  <strong>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>

                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>

              </div>
            ))}

            <button
              className="clear-cart-button"
              onClick={clearCart}
            >
              Clear Cart
            </button>
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <strong className="free-delivery">FREE</strong>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
            </div>

            <Link to="/checkout" className="checkout-button">
  Proceed to Checkout →
</Link>
            <Link to="/products" className="back-shopping">
              ← Continue Shopping
            </Link>
          </div>

        </div>
      )}
    </div>
  );
}

export default Cart;
