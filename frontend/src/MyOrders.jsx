import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft, Package } from "lucide-react";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your orders.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/orders/my-orders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="my-orders-page">
      <Link to="/" className="orders-logo">
        MONOSTORE.
      </Link>

      <main className="orders-container">
        <Link to="/" className="orders-back">
          <ArrowLeft size={18} /> Continue Shopping
        </Link>

        <div className="orders-heading">
          <ShoppingBag size={30} />
          <h1>My Orders</h1>
          <p>View and track your purchases.</p>
        </div>

        {loading ? (
          <div className="orders-message">
            <p>Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="orders-message orders-error">
            {error}
            <p>
              <Link to="/login">Login again</Link>
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <Package size={55} />
            <h2>No orders yet</h2>
            <p>Your placed orders will appear here.</p>
            <Link to="/">START SHOPPING</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order._id}>
                <div className="order-card-header">
                  <div>
                    <span>ORDER ID</span>
                    <strong>{order._id}</strong>
                  </div>

                  <span className="order-status">
                    {order.orderStatus}
                  </span>
                </div>

                <div className="order-products">
                  {order.items.map((item, index) => (
                    <div
                      className="order-product"
                      key={`${order._id}-${index}`}
                    >
                      {item.image && (
                        <img src={item.image} alt={item.name} />
                      )}

                      <div>
                        <h3>{item.name}</h3>
                        <p>
                          Quantity: {item.quantity}
                        </p>
                        <strong>
                          ₹{(
                            Number(item.price) * item.quantity
                          ).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-card-footer">
                  <div>
                    <span>Order Date</span>
                    <strong>
                      {new Date(order.createdAt).toLocaleDateString(
                        "en-IN"
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong>
                      ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div>
                    <span>Payment</span>
                    <strong>{order.paymentMethod}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyOrders;