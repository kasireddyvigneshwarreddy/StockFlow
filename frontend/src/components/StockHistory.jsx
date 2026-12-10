
import { ArrowDownCircle, ArrowUpCircle, History } from "lucide-react";

function exportStockHistory(history) {
  const columns = ["productName", "type", "quantity", "previousStock", "newStock", "reason", "date"];
  const escapeCsv = (value) => {
    const text = String(value ?? "");
    // Prevent spreadsheet formula execution from untrusted text cells.
    const safeText = typeof value === "string" && /^[\s\u0000-\u001f]*[=+\-@]/.test(text)
      ? "'" + text
      : text;
    return '"' + safeText.replace(/"/g, '""') + '"';
  };
  const rows = [
    columns.join(","),
    ...history.map((item) => columns.map((column) => escapeCsv(item[column])).join(",")),
  ];
  const blob = new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "stockflow-stock-history.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Let the browser start consuming the blob before releasing its object URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function StockHistory({ history }) {
  return (
    <div className="panel stock-history-panel">
      <div className="panel-header">
        <div>
          <h3>Stock Adjustment History</h3>
          <p>Recent inventory movements</p>
        </div>
        <div className="stock-history-actions">
          <button type="button" className="reset-product-filters" onClick={() => exportStockHistory(history)} disabled={history.length === 0}>Export CSV</button>
          <History size={20} />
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
            {history.length > 0 ? (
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
