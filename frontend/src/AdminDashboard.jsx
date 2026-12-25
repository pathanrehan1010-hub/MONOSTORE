import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  RefreshCw,
} from "lucide-react";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
    rating: "0",
    isFeatured: false,
  };

  const [formData, setFormData] = useState(emptyForm);

  const token = localStorage.getItem("token");

  const adminAPI = axios.create({
    baseURL: "http://localhost:5000/api/admin",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // Load products and orders
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, orderResponse] = await Promise.all([
        adminAPI.get("/products"),
        adminAPI.get("/orders"),
      ]);

      setProducts(productResponse.data.products || []);
      setOrders(orderResponse.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchDashboardData();
  }, []);

  // Form input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add or Update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const productData = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        rating: Number(formData.rating),
      };

      if (editingId) {
        await adminAPI.put(
          `/products/${editingId}`,
          productData
        );

        setMessage("Product updated successfully!");
      } else {
        await adminAPI.post("/products", productData);

        setMessage("Product added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);
      setActiveTab("products");

      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save product."
      );
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      category: product.category || "",
      image: product.image || "",
      stock: product.stock ?? "",
      rating: product.rating ?? "0",
      isFeatured: product.isFeatured || false,
    });

    setEditingId(product._id);
    setActiveTab("add-product");
    setMessage("");
    setError("");
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await adminAPI.delete(`/products/${id}`);
      setMessage("Product deleted successfully!");
      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete product."
      );
    }
  };

  // Update order status
  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await adminAPI.put(`/orders/${orderId}/status`, {
        orderStatus,
      });

      setMessage("Order status updated successfully!");
      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update order status."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="admin-loading">
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <Link to="/" className="admin-logo">
          MONOSTORE<span>.</span>
        </Link>

        <p className="admin-label">ADMIN PANEL</p>

        <button
          className={activeTab === "overview" ? "active" : ""}
          onClick={() => setActiveTab("overview")}
        >
          <LayoutDashboard size={18} />
          Overview
        </button>

        <button
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          <Package size={18} />
          Products
        </button>

        <button
          className={activeTab === "add-product" ? "active" : ""}
          onClick={() => {
            setFormData(emptyForm);
            setEditingId(null);
            setMessage("");
            setError("");
            setActiveTab("add-product");
          }}
        >
          <Plus size={18} />
          Add Product
        </button>

        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          <ShoppingBag size={18} />
          Orders
        </button>

        <button
          className="admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <p>MONOSTORE MANAGEMENT</p>
            <h1>
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "products" && "Manage Products"}
              {activeTab === "add-product" &&
                (editingId ? "Edit Product" : "Add New Product")}
              {activeTab === "orders" && "Manage Orders"}
            </h1>
          </div>

          <button
            className="admin-refresh"
            onClick={fetchDashboardData}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {message && (
          <div className="admin-success">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {/* Overview */}
        {activeTab === "overview" && (
          <section className="admin-overview">

            <div className="admin-stat-grid">

              <div className="admin-stat-card">
                <Package size={25} />
                <p>Total Products</p>
                <h2>{products.length}</h2>
              </div>

              <div className="admin-stat-card">
                <ShoppingBag size={25} />
                <p>Total Orders</p>
                <h2>{orders.length}</h2>
              </div>

              <div className="admin-stat-card">
                <Package size={25} />
                <p>Delivered Orders</p>
                <h2>
                  {orders.filter(
                    (order) => order.orderStatus === "Delivered"
                  ).length}
                </h2>
              </div>

              <div className="admin-stat-card">
                <ShoppingBag size={25} />
                <p>Pending Orders</p>
                <h2>
                  {orders.filter(
                    (order) =>
                      order.orderStatus === "Placed" ||
                      order.orderStatus === "Processing"
                  ).length}
                </h2>
              </div>

            </div>

            <div className="admin-overview-box">
              <h2>Welcome to MONOSTORE Admin</h2>
              <p>
                Manage your products and customer orders from
                this dashboard.
              </p>

              <button onClick={() => setActiveTab("products")}>
                Manage Products
              </button>
            </div>

          </section>
        )}

        {/* Products */}
        {activeTab === "products" && (
          <section className="admin-section">

            <div className="admin-section-heading">
              <h2>All Products ({products.length})</h2>

              <button
                onClick={() => {
                  setFormData(emptyForm);
                  setEditingId(null);
                  setActiveTab("add-product");
                }}
              >
                <Plus size={17} />
                Add Product
              </button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="admin-product-cell">
                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                            />
                          )}
                          <strong>{product.name}</strong>
                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td>{product.stock}</td>

                      <td>
                        <div className="admin-actions">
                          <button
                            onClick={() => handleEdit(product)}
                            title="Edit Product"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="admin-delete"
                            onClick={() => handleDelete(product._id)}
                            title="Delete Product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {products.length === 0 && (
                <p className="admin-empty">
                  No products available.
                </p>
              )}
            </div>

          </section>
        )}

        {/* Add / Edit Product */}
        {activeTab === "add-product" && (
          <section className="admin-section">

            <form
              className="admin-product-form"
              onSubmit={handleSubmit}
            >
              <div>
                <label>Product Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-form-grid">
                <div>
                  <label>Price (₹)</label>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Category</label>
                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Stock</label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Rating</label>
                  <input
                    name="rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label>Product Image URL</label>
                <input
                  name="image"
                  type="url"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <label className="admin-featured-check">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                />
                Mark as Featured Product
              </label>

              <div className="admin-form-actions">
                <button type="submit">
                  {editingId ? "UPDATE PRODUCT" : "ADD PRODUCT"}
                </button>

                <button
                  type="button"
                  className="admin-cancel"
                  onClick={() => {
                    setFormData(emptyForm);
                    setEditingId(null);
                    setActiveTab("products");
                  }}
                >
                  CANCEL
                </button>
              </div>
            </form>

          </section>
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <section className="admin-section">

            <h2>Customer Orders ({orders.length})</h2>

            {orders.length === 0 ? (
              <p className="admin-empty">No orders available.</p>
            ) : (
              <div className="admin-orders-list">

                {orders.map((order) => (
                  <article className="admin-order-card" key={order._id}>

                    <div className="admin-order-header">
                      <div>
                        <span>ORDER ID</span>
                        <strong>{order._id}</strong>
                      </div>

                      <span className="admin-order-status">
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="admin-order-details">
                      <p>
                        <strong>Customer:</strong>{" "}
                        {order.user?.name || "Unknown"}
                      </p>

                      <p>
                        <strong>Email:</strong>{" "}
                        {order.user?.email || "Not available"}
                      </p>

                      <p>
                        <strong>Total:</strong>{" "}
                        ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                      </p>

                      <p>
                        <strong>Payment:</strong>{" "}
                        {order.paymentMethod}
                      </p>
                    </div>

                    <div className="admin-order-products">
                      {order.items.map((item, index) => (
                        <p key={`${order._id}-${index}`}>
                          {item.name} × {item.quantity}
                        </p>
                      ))}
                    </div>

                    <div className="admin-status-control">
                      <label>Update Order Status</label>

                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          handleStatusChange(
                            order._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Placed">Placed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;