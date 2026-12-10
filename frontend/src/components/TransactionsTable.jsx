import { useEffect, useState } from "react";
import { api } from "../services/api";

function TransactionsTable() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([api.getSales(), api.getPurchases()])
      .then(([salesResponse, purchaseResponse]) => {
        const sales = (salesResponse.data || []).map((sale) => ({
          id: sale.saleCode || sale.id,
          customer: sale.customerName,
          product: sale.product?.name || "Product",
          date: sale.saleDate || sale.createdAt,
          amount: sale.totalAmount,
          type: "Sale",
          status: sale.paymentStatus,
        }));
        const purchases = (purchaseResponse.data || []).map((purchase) => ({
          id: purchase.purchaseCode || purchase.id,
          customer: purchase.supplier?.name || "Supplier",
          product: purchase.product?.name || "Product",
          date: purchase.purchaseDate || purchase.createdAt,
          amount: purchase.totalAmount,
          type: "Purchase",
          status: purchase.status,
        }));

        const latest = [...sales, ...purchases]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 8);

        if (active) setTransactions(latest);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load recent transactions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  return (
    <div className="panel transactions-panel">
      <div className="panel-header">
        <div>
          <h3>Recent Transactions</h3>
          <p>Latest sales and purchase activities</p>
        </div>
      </div>

      {error && <p className="product-form-error" role="alert">{error}</p>}

      <div className="table-container">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Customer / Supplier</th>
              <th>Product</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="empty-products">Loading transactions...</td></tr>
            ) : transactions.length === 0 ? (
              <tr><td colSpan="7" className="empty-products">No transactions recorded yet.</td></tr>
            ) : transactions.map((transaction) => (
              <tr key={transaction.type + "-" + transaction.id}>
                <td>{transaction.id}</td>
                <td>{transaction.customer}</td>
                <td>{transaction.product}</td>
                <td>{transaction.date ? new Date(transaction.date).toLocaleDateString("en-IN") : "—"}</td>
                <td>₹{Number(transaction.amount).toLocaleString("en-IN")}</td>
                <td>{transaction.type}</td>
                <td>
                  <span className={`transaction-status ${String(transaction.status).toLowerCase()}`}>
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TransactionsTable;
