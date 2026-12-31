
import { ArrowDownCircle, ArrowUpCircle, History } from "lucide-react";
import { downloadCsv } from "../utils/csv";

function StockHistory({ history, pagination, loading, onPageChange, filters, onFiltersChange }) {
  return (
    <div className="panel stock-history-panel">
      <div className="panel-header">
        <div>
          <h3>Stock Adjustment History</h3>
          <p>Recent inventory movements</p>
        </div>
        <div className="stock-history-actions">
          <button type="button" className="reset-product-filters" onClick={() => downloadCsv("stockflow-stock-history.csv", ["productName", "type", "quantity", "previousStock", "newStock", "reason", "date"], history)} disabled={history.length === 0}>Export CSV</button>
          <History size={20} />
        </div>
      </div>

      <div className="product-filters advanced-product-filters" aria-label="Stock history filters">
        <label>
          Movement
          <select value={filters.type} onChange={(event) => onFiltersChange({ ...filters, type: event.target.value })}>
            <option value="">All movements</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
          </select>
        </label>
        <label>
          From
          <input type="date" aria-label="Stock history from date" value={filters.from} onChange={(event) => onFiltersChange({ ...filters, from: event.target.value })} />
        </label>
        <label>
          To
          <input type="date" aria-label="Stock history to date" value={filters.to} onChange={(event) => onFiltersChange({ ...filters, to: event.target.value })} />
        </label>
        <button
          type="button"
          className="reset-product-filters"
          onClick={() => onFiltersChange({ type: "", from: "", to: "" })}
          disabled={!filters.type && !filters.from && !filters.to}
        >
          Clear filters
        </button>
      </div>

      <div className="product-pagination">
        <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)} · {pagination.total} stock movements</span>
        <div>
          <button type="button" className="reset-product-filters" disabled={pagination.page <= 1 || loading} onClick={() => onPageChange((page) => Math.max(1, page - 1))}>Previous</button>
          <button type="button" className="reset-product-filters" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => onPageChange((page) => page + 1)}>Next</button>
        </div>
      </div>

      <div className="table-container">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Movement</th>
              <th>Quantity</th>
              <th>Previous</th>
              <th>New Stock</th>
              <th>Reason</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="empty-products">Loading stock history...</td></tr>
            ) : history.length > 0 ? (
              history.map((item) => (
                <tr key={item.id}>
                  <td>{item.productName}</td>
                  <td>
                    <span
                      className={`stock-movement ${item.type === "IN" ? "stock-in" : "stock-out"}`}
                    >
                      {item.type === "IN" ? (
                        <ArrowUpCircle size={14} />
                      ) : (
                        <ArrowDownCircle size={14} />
                      )}
                      {item.type}
                    </span>
                  </td>
                  <td>{item.quantity}</td>
                  <td>{item.previousStock}</td>
                  <td>{item.newStock}</td>
                  <td>{item.reason}</td>
                  <td>{item.date}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-products">
                  No stock adjustments recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StockHistory;
