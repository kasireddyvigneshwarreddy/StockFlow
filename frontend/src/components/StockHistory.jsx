
import { ArrowDownCircle, ArrowUpCircle, History } from "lucide-react";
import { downloadCsv } from "../utils/csv";

function StockHistory({ history }) {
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
