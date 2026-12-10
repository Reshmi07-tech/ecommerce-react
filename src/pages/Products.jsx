
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";

function Products() {
  const [productData, setProductData] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/products");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load products.");
        }

        const formattedProducts = data.products.map((product) => ({
          id: product.productId,
          name: product.name,
          category: product.category,
          price: product.price,
          emoji:
            product.category === "Electronics"
              ? "🎧"
              : product.category === "Fashion"
              ? "👟"
              : "🕶️"
        }));

        setProductData(formattedProducts);
      } catch (error) {
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product);
    setMessage(`${product.name} added to cart!`);

    setTimeout(() => {
      setMessage("");
    }, 2000);
  };

  const categories = [
    "All",
    ...new Set(productData.map((product) => product.category))
  ];

  const filteredProducts = productData.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="products-page">
      <div className="products-header">
        <p>DISCOVER YOUR FAVOURITES</p>
        <h1>Explore Products</h1>
        <span>Find everything you love, all in one place.</span>
      </div>

      <div className="products-controls">
        <input
          type="text"
          placeholder="🔍 Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All Categories" : item}
            </option>
          ))}
        </select>
      </div>

      {message && (
        <p className="cart-success-message">{message}</p>
      )}

      {loading ? (
        <p className="products-count">Loading products...</p>
      ) : error ? (
        <p className="no-products">{error}</p>
      ) : (
        <>
          <div className="products-count">
            Showing {filteredProducts.length} products
          </div>

          <div className="products-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    {product.emoji}
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <div className="product-bottom">
                      <strong>
                        ₹{product.price.toLocaleString("en-IN")}
                      </strong>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart +
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-products">
                <h2>No products found 😕</h2>
                <p>Try another product name or category.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Products;
