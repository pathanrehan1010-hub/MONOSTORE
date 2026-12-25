import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  ShoppingCart,
  Menu,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import "./App.css";

function App() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Get logged-in user
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("checkoutCart");

    setUser(null);
    setCart([]);

    alert("Logout successful!");
    navigate("/login");
  };

  // Fetch products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/products"
        );

        const productList = response.data.products || [];

        setProducts(
          productList.map((product) => ({
            ...product,
            id: product._id,
          }))
        );
      } catch (err) {
        console.error("Product loading error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Categories
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter(
          (product) => product.category === selectedCategory
        );

  // Add product to cart
  const addToCart = (product) => {
    if (product.stock <= 0) {
      alert("This product is out of stock.");
      return;
    }

    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Maximum available stock reached.");
          return previousCart;
        }

        return previousCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.id === id && item.quantity < item.stock
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove item
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // Cart count
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Cart total
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Checkout connection
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before checkout.");
      setCartOpen(false);
      navigate("/login");
      return;
    }

    localStorage.setItem(
      "checkoutCart",
      JSON.stringify(cart)
    );

    setCartOpen(false);
    navigate("/checkout");
  };

  return (
    <div className="app">

      {/* Announcement Bar */}
      <div className="announcement-bar">
        FREE SHIPPING ON ORDERS ABOVE ₹999
      </div>

      {/* Navbar */}
      <header className="navbar">

        <button
          className="icon-button mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <a href="#home" className="logo">
          MONOSTORE<span>.</span>
        </a>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#collections" onClick={() => setMenuOpen(false)}>
            Collections
          </a>

          <a href="#products" onClick={() => setMenuOpen(false)}>
            Shop
          </a>

          <a href="#footer" onClick={() => setMenuOpen(false)}>
            About
          </a>
        </nav>

        {/* Account and Cart */}
        <div className="navbar-actions">

          {user ? (
            <>
              <span className="welcome-user">
                Hi, {user.name}
              </span>

              <Link
                to="/my-orders"
                className="auth-nav-button"
                onClick={() => setMenuOpen(false)}
              >
                MY ORDERS
              </Link>

              <button
                className="auth-nav-button"
                onClick={handleLogout}
              >
                LOGOUT
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="auth-nav-button">
                LOGIN
              </Link>

              <Link to="/register" className="auth-nav-button">
                REGISTER
              </Link>
            </>
          )}

          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={20} />
            <span>Cart ({cartCount})</span>
          </button>

        </div>
      </header>

      {/* Hero Section */}
      <section className="hero" id="home">

        <div className="hero-content">
          <p className="hero-subtitle">
            NEW COLLECTION 2026
          </p>

          <h1>
            SIMPLE.
            <br />
            MODERN.
            <br />
            TIMELESS.
          </h1>

          <p className="hero-description">
            Discover premium essentials designed for everyday living.
            Quality products, simple style, and a better shopping
            experience.
          </p>

          <a href="#products" className="shop-now-button">
            EXPLORE PRODUCTS <ArrowRight size={18} />
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
            alt="Modern fashion store"
          />
        </div>

      </section>

      {/* Collections */}
      <section className="collections-section" id="collections">

        <div className="section-heading">
          <p>EXPLORE</p>
          <h2>Our Collections</h2>
        </div>

        <div className="collection-grid">
          {["Electronics", "Fashion", "Lifestyle"].map(
            (category) => (
              <button
                className="collection-card"
                key={category}
                onClick={() => {
                  setSelectedCategory(
                    categories.includes(category) ? category : "All"
                  );

                  document
                    .getElementById("products")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span>{category}</span>
                <ArrowRight />
              </button>
            )
          )}
        </div>

      </section>

      {/* Products */}
      <section className="products-section" id="products">

        <div className="section-heading">
          <p>OUR STORE</p>
          <h2>Featured Products</h2>
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category ? "filter-active" : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-message">
            <LoaderCircle className="loading-icon" />
            <p>Loading products...</p>
          </div>
        ) : error ? (
          <div className="error-message">
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-products">
            <ShoppingCart size={40} />
            <h3>No products found</h3>
            <p>
              Add products to your MongoDB database to display them here.
            </p>
          </div>
        ) : (
          <div className="product-grid">

            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>

                <div className="product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  {product.isFeatured && (
                    <span className="product-tag">
                      FEATURED
                    </span>
                  )}
                </div>

                <div className="product-info">

                  <p className="product-category">
                    {product.category}
                  </p>

                  <h3>{product.name}</h3>

                  <p className="product-description">
                    {product.description}
                  </p>

                  <div className="product-bottom">

                    <strong>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </strong>

                    <button
                      className="add-cart-button"
                      disabled={product.stock <= 0}
                      onClick={() => addToCart(product)}
                    >
                      {product.stock <= 0
                        ? "SOLD OUT"
                        : "ADD TO CART"}
                    </button>

                  </div>

                  <small>
                    {product.stock > 0
                      ? `${product.stock} available`
                      : "Out of stock"}
                  </small>

                </div>
              </article>
            ))}

          </div>
        )}

      </section>

      {/* Shopping Cart */}
      {cartOpen && (
        <div
          className="cart-overlay"
          onClick={() => setCartOpen(false)}
        >

          <aside
            className="cart-panel"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="cart-header">
              <h2>Your Cart ({cartCount})</h2>

              <button
                className="icon-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={48} />
                <h3>Your cart is empty</h3>
                <p>Discover something you love.</p>

                <button onClick={() => setCartOpen(false)}>
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : (
              <>

                <div className="cart-items">

                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>

                      <img
                        src={item.image}
                        alt={item.name}
                      />

                      <div className="cart-item-details">
                        <h4>{item.name}</h4>

                        <strong>
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </strong>

                        <div className="quantity-controls">

                          <button
                            onClick={() => decreaseQuantity(item.id)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() => increaseQuantity(item.id)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>

                          <button
                            className="remove-button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </div>

                    </div>
                  ))}

                </div>

                <div className="cart-footer">

                  <div className="cart-total">
                    <span>Subtotal</span>

                    <strong>
                      ₹{cartTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <button
                    className="checkout-button"
                    onClick={handleCheckout}
                  >
                    CHECKOUT <ArrowRight size={18} />
                  </button>

                  <p>
                    Shipping and taxes calculated at checkout.
                  </p>

                </div>

              </>
            )}

          </aside>
        </div>
      )}

      {/* Footer */}
      <footer className="footer" id="footer">

        <a href="#home" className="logo">
          MONOSTORE<span>.</span>
        </a>

        <p>
          Simple products. Timeless style.
          A better everyday experience.
        </p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#products">Shop</a>
          <a href="#collections">Collections</a>
          {user && (
            <Link to="/my-orders">My Orders</Link>
          )}
        </div>

        <small>
          © 2026 MONOSTORE. All rights reserved.
        </small>

      </footer>

    </div>
  );
}

export default App;