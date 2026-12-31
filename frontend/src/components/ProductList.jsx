
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";

import { api } from "../services/api";
import { downloadCsv } from "../utils/csv";
import { LOW_STOCK_THRESHOLD } from "../constants/inventory";
import AddProductForm from "./AddProductForm";
import StockAdjustment from "./StockAdjustment";
import StockHistory from "./StockHistory";

function getItems(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.products)) return response.products;
  return [];
}

function ProductList() {
  const [productList, setProductList] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [stockHistory, setStockHistory] = useState([]);
  const [stockHistoryPage, setStockHistoryPage] = useState(1);
  const [stockHistoryFilters, setStockHistoryFilters] = useState({ type: "", from: "", to: "" });
  const [stockHistoryPagination, setStockHistoryPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [stockHistoryLoading, setStockHistoryLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [adjustingProduct, setAdjustingProduct] = useState(null);

  async function loadProducts() {
    const stockStatus = stockFilter === "Available"
      ? "available"
      : stockFilter === "Low Stock"
        ? "low"
        : stockFilter === "Out of Stock"
          ? "out"
          : "";
    const [response, categoryResponse] = await Promise.all([
      api.getProducts({
        page: currentPage,
        limit: 25,
        search,
        category: category === "All" ? "" : category,
        stockStatus,
      }),
      api.getProductCategories(),
    ]);
    setProductList(getItems(response));
    setAvailableCategories(Array.isArray(categoryResponse?.data) ? categoryResponse.data : []);
    setPagination(response.pagination || { page: currentPage, limit: 25, total: getItems(response).length, totalPages: 1 });
  }

  async function loadStockHistory(page = stockHistoryPage, filters = stockHistoryFilters) {
    setStockHistoryLoading(true);
    try {
      const response = await api.getStockHistory({ page, limit: 10, ...filters });
      const records = getItems(response);
      setStockHistory(
        records.map((item) => ({
          ...item,
          productId: item.productId,
          productName: item.product?.name || item.productName || "Product",
          date: item.createdAt
            ? new Date(item.createdAt).toISOString().slice(0, 10)
            : item.date,
        }))
      );
      setStockHistoryPagination(response.pagination || { page, limit: 10, total: records.length, totalPages: 1 });
    } catch (err) {
      setError(err.message || "Unable to load stock history.");
    } finally {
      setStockHistoryLoading(false);
    }
  }

  async function refreshData() {
    setError("");
    setLoading(true);

    try {
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshData();
  }, [currentPage, search, category, stockFilter]);

  useEffect(() => {
    loadStockHistory(stockHistoryPage);
  }, [stockHistoryPage, stockHistoryFilters]);

  const categories = ["All", ...availableCategories];

  const filteredProducts = useMemo(() => {
    const result = productList.filter((product) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(searchText) ||
        product.productCode?.toLowerCase().includes(searchText) ||
        product.id?.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "Available" && product.stock >= LOW_STOCK_THRESHOLD) ||
        (stockFilter === "Low Stock" &&
          product.stock > 0 &&
          product.stock < LOW_STOCK_THRESHOLD) ||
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

  async function handleAddProduct(newProduct) {
    await api.createProduct(newProduct);
    await loadProducts();
    setShowForm(false);
    resetFilters();
  }

  async function handleUpdateProduct(updatedProduct) {
    await api.updateProduct(updatedProduct.id, {
      productCode: updatedProduct.productCode,
      name: updatedProduct.name,
      category: updatedProduct.category,
      price: Number(updatedProduct.price),
      stock: Number(updatedProduct.stock),
    });

    await loadProducts();
    setEditingProduct(null);
  }

  async function handleDeleteProduct() {
    if (!deletingProduct) return;

    try {
      setError("");
      await api.deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to delete product.");
    }
  }

  async function handleStockAdjustment({
    product,
    type,
    quantity,
    reason,
  }) {
    try {
      setError("");

      await api.adjustStock({
        productId: product.id,
        type,
        quantity: Number(quantity),
        reason,
      });

      setAdjustingProduct(null);
      setStockHistoryPage(1);
      await Promise.all([loadProducts(), loadStockHistory(1)]);
    } catch (err) {
      setError(err.message || "Unable to adjust stock.");
    }
  }

  function resetFilters() {
    setCurrentPage(1);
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
        <button
          type="button"
          className="reset-product-filters"
          onClick={() => downloadCsv("stockflow-products.csv", ["productCode", "name", "category", "price", "stock"], filteredProducts)}
          disabled={filteredProducts.length === 0}
        >
          Export CSV
        </button>
      </div>

      {error && (
        <div className="product-form-error">
          {error}
          <button onClick={refreshData} type="button">
            Retry
          </button>
        </div>
      )}

      <div className="product-filters advanced-product-filters">
        <div className="product-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by product name or code..."
            value={search}
            onChange={(e) => { setCurrentPage(1); setSearch(e.target.value); }}
          />
        </div>

        <select
          value={category}
          onChange={(e) => { setCurrentPage(1); setCategory(e.target.value); }}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All Categories" : item}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => { setCurrentPage(1); setStockFilter(e.target.value); }}
        >
          <option value="All">All Stock Levels</option>
          <option value="Available">Available</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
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

      <div className="product-pagination">
        <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)} · {pagination.total} products</span>
        <div>
          <button type="button" className="reset-product-filters" disabled={currentPage <= 1 || loading} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>Previous</button>
          <button type="button" className="reset-product-filters" disabled={currentPage >= pagination.totalPages || loading} onClick={() => setCurrentPage((page) => page + 1)}>Next</button>
        </div>
      </div>

      <div className="product-results-info">
        {loading
          ? "Loading products..."
          : `Showing ${filteredProducts.length} of ${pagination.total} products`}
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
              {!loading &&
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name-cell">
                        <span className="product-icon">
                          <Package size={18} />
                        </span>
                        {product.name}
                      </div>
                    </td>

                    <td>{product.productCode}</td>
                    <td>{product.category}</td>
                    <td>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>
                    <td>{product.stock}</td>

                    <td>
                      <span
                        className={`transaction-status ${
                          product.stock === 0
                            ? "cancelled"
                            : product.stock < LOW_STOCK_THRESHOLD
                              ? "pending"
                              : "completed"
                        }`}
                      >
                        {product.stock === 0
                          ? "Out of Stock"
                          : product.stock < LOW_STOCK_THRESHOLD
                            ? "Low Stock"
                            : "Available"}
                      </span>
                    </td>

                    <td>
                      <div className="product-action-buttons">
                        <button
                          className="edit-product-button"
                          onClick={() => setEditingProduct(product)}
                        >
                          <Pencil size={15} /> Edit
                        </button>

                        <button
                          className="adjust-stock-button"
                          onClick={() => setAdjustingProduct(product)}
                        >
                          <ClipboardList size={15} /> Adjust
                        </button>

                        <button
                          className="delete-product-button"
                          onClick={() => setDeletingProduct(product)}
                        >
                          <Trash2 size={15} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-products">
                    No products match your filters.
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan="7" className="empty-products">
                    Loading inventory...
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

      {adjustingProduct && (
        <StockAdjustment
          product={adjustingProduct}
          onSave={handleStockAdjustment}
          onClose={() => setAdjustingProduct(null)}
        />
      )}

      {deletingProduct && (
        <div className="product-modal-backdrop">
          <div className="delete-confirmation-modal" role="alertdialog">
            <div className="delete-warning-icon">
              <AlertTriangle size={26} />
            </div>

            <h3>Delete Product?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deletingProduct.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="product-form-actions">
              <button
                className="cancel-product-button"
                onClick={() => setDeletingProduct(null)}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-button"
                onClick={handleDeleteProduct}
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}

      <StockHistory
        history={stockHistory}
        pagination={stockHistoryPagination}
        loading={stockHistoryLoading}
        onPageChange={setStockHistoryPage}
        filters={stockHistoryFilters}
        onFiltersChange={(nextFilters) => { setStockHistoryPage(1); setStockHistoryFilters(nextFilters); }}
      />
    </section>
  );
}

export default ProductList;
