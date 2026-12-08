
import { useMemo, useState } from "react";
import {
  Search,
  Package,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  ArrowUpDown,
  Filter,
} from "lucide-react";

import { products } from "../data/products";
import AddProductForm from "./AddProductForm";

function ProductList() {
  const [productList, setProductList] = useState(products);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const categories = [
    "All",
    ...new Set(productList.map((product) => product.category)),
  ];

  const filteredProducts = useMemo(() => {
    let result = productList.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.id.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "Available" && product.stock >= 10) ||
        (stockFilter === "Low Stock" &&
          product.stock > 0 &&
          product.stock < 10) ||
        (stockFilter === "Out of Stock" && product.stock === 0);

      return matchesSearch && matchesCategory && matchesStock;
    });

    switch (sortBy) {
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "stock-low":
        result.sort((a, b) => a.stock - b.stock);
        break;

      case "stock-high":
        result.sort((a, b) => b.stock - a.stock);
        break;

      default:
        break;
    }

    return result;
  }, [productList, search, category, stockFilter, sortBy]);

  function handleAddProduct(newProduct) {
    setProductList((previous) => [newProduct, ...previous]);
    setShowForm(false);
    setSearch("");
    setCategory("All");
    setStockFilter("All");
    setSortBy("default");
  }

  function handleUpdateProduct(updatedProduct) {
    setProductList((previous) =>
      previous.map((product) =>
        product.id === updatedProduct.id ? updatedProduct : product
      )
    );

    setEditingProduct(null);
  }

  function handleDeleteProduct() {
    if (!deletingProduct) return;

    setProductList((previous) =>
      previous.filter((product) => product.id !== deletingProduct.id)
    );

    setDeletingProduct(null);
  }

  function resetFilters() {
    setSearch("");
    setCategory("All");
    setStockFilter("All");
    setSortBy("default");
  }

  return (
    <section className="product-list-section">
      <div className="product-list-heading">
        <div>
          <h2>Product Inventory</h2>
          <p>Manage and monitor your available products</p>
        </div>

        <button
          className="add-product-trigger"
          onClick={() => setShowForm(true)}
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="product-filters advanced-product-filters">
        <div className="product-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by product name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All Categories" : item}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          aria-label="Filter by stock status"
        >
          <option value="All">All Stock Levels</option>
          <option value="Available">Available</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
        >
          <option value="default">Default Order</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="stock-low">Stock: Low to High</option>
          <option value="stock-high">Stock: High to Low</option>
        </select>

        <button
          type="button"
          className="reset-product-filters"
          onClick={resetFilters}
        >
          Reset
        </button>
      </div>

      <div className="product-results-info">
        <span>
          <Filter size={15} />
          Showing {filteredProducts.length} of {productList.length} products
        </span>
        <span>
          <ArrowUpDown size={15} />
          {sortBy === "default" ? "Default order" : "Sorted results"}
        </span>
      </div>

      <div className="panel product-table-panel">
        <div className="table-container">
          <table className="transactions-table product-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Product ID</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="product-name-cell">
                      <span className="product-icon">
                        <Package size={18} />
                      </span>
                      {product.name}
                    </div>
                  </td>

                  <td>{product.id}</td>
                  <td>{product.category}</td>
                  <td>₹{product.price.toLocaleString("en-IN")}</td>
                  <td>{product.stock}</td>

                  <td>
                    <span
                      className={`transaction-status ${
                        product.stock === 0
                          ? "cancelled"
                          : product.stock < 10
                            ? "pending"
                            : "completed"
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of Stock"
                        : product.stock < 10
                          ? "Low Stock"
                          : "Available"}
                    </span>
                  </td>

                  <td>
                    <div className="product-action-buttons">
                      <button
                        type="button"
                        className="edit-product-button"
                        onClick={() => setEditingProduct(product)}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-product-button"
                        onClick={() => setDeletingProduct(product)}
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-products">
                    No products match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <AddProductForm
          onAdd={handleAddProduct}
          onClose={() => setShowForm(false)}
        />
      )}

      {editingProduct && (
        <AddProductForm
          product={editingProduct}
          onUpdate={handleUpdateProduct}
          onClose={() => setEditingProduct(null)}
        />
      )}

      {deletingProduct && (
        <div className="product-modal-backdrop">
          <div
            className="delete-confirmation-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <div className="delete-warning-icon">
              <AlertTriangle size={26} />
            </div>

            <h3 id="delete-title">Delete Product?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deletingProduct.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="product-form-actions">
              <button
                type="button"
                className="cancel-product-button"
                onClick={() => setDeletingProduct(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete-button"
                onClick={handleDeleteProduct}
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductList;