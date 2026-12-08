
import { useState } from "react";
import {
  Search,
  Package,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { products } from "../data/products";
import AddProductForm from "./AddProductForm";

function ProductList() {
  const [productList, setProductList] = useState(products);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const categories = [
    "All",
    ...new Set(productList.map((product) => product.category)),
  ];

  const filteredProducts = productList.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.id.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  function handleAddProduct(newProduct) {
    setProductList((previous) => [newProduct, ...previous]);
    setShowForm(false);
    setSearch("");
    setCategory("All");
  }

  function handleEditProduct(product) {
    setEditingProduct(product);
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

      <div className="product-filters">
        <div className="product-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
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
                        product.stock < 10 ? "pending" : "completed"
                      }`}
                    >
                      {product.stock < 10 ? "Low Stock" : "Available"}
                    </span>
                  </td>

                  <td>
                    <div className="product-action-buttons">
                      <button
                        type="button"
                        className="edit-product-button"
                        onClick={() => handleEditProduct(product)}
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
                    No products found.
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
