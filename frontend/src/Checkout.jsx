import "./Checkout.css";
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft } from "lucide-react";

function Checkout() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cart = JSON.parse(localStorage.getItem("checkoutCart") || "[]");

  const totalAmount = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/orders",
        {
          items: cart.map((item) => ({
            productId: item.id || item._id,
            quantity: item.quantity,
          })),
          shippingAddress: formData,
          paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Order placed successfully!");

      localStorage.removeItem("checkoutCart");

      navigate("/my-orders");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to place order."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <Link to="/" className="checkout-logo">
        MONOSTORE.
      </Link>

      <div className="checkout-container">
        <div className="checkout-heading">
          <Link to="/" className="back-link">
            <ArrowLeft size={18} /> Continue Shopping
          </Link>

          <h1>Checkout</h1>
          <p>Complete your details to place your order.</p>
        </div>

        <div className="checkout-grid">
          <form onSubmit={handleSubmit} className="checkout-form">
            <h2>Shipping Information</h2>

            <label>Full Name</label>
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              placeholder="Enter full name"
            />

            <label>Phone Number</label>
            <input
              name="phone"
              type="tel"
              pattern="[0-9]{10}"
              maxLength={10}
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="10-digit mobile number"
            />

            <label>Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder="House number, street, area"
            />

            <div className="checkout-row">
              <div>
                <label>City</label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>State</label>
                <input
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label>PIN Code</label>
            <input
              name="pincode"
              type="text"
              pattern="[0-9]{6}"
              maxLength={6}
              value={formData.pincode}
              onChange={handleChange}
              required
              placeholder="6-digit PIN code"
            />

            <h2>Payment Method</h2>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              Cash on Delivery
            </label>

            {error && <p className="checkout-error">{error}</p>}

            <button
              type="submit"
              className="place-order-button"
              disabled={loading || cart.length === 0}
            >
              {loading ? "PLACING ORDER..." : "PLACE ORDER"}
            </button>
          </form>

          <div className="checkout-summary">
            <h2>Order Summary</h2>

            {cart.map((item) => (
              <div className="checkout-item" key={item.id || item._id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}

            <div className="checkout-total">
              <span>Total</span>
              <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
            </div>

            <ShoppingBag size={30} />
            <p>Thank you for shopping with MONOSTORE.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;