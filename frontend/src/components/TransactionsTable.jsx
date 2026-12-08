import { transactions } from "../data/transactions";

function TransactionsTable() {
  return (
    <div className="panel transactions-panel">
      <div className="panel-header">
        <div>
          <h3>Recent Transactions</h3>
          <p>Latest sales and purchase activities</p>
        </div>
      </div>

      <div className="table-container">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{transaction.id}</td>
                <td>{transaction.customer}</td>
                <td>{transaction.product}</td>
                <td>{transaction.date}</td>
                <td>₹{transaction.amount.toLocaleString("en-IN")}</td>
                <td>{transaction.type}</td>
                <td>
                  <span
                    className={`transaction-status ${transaction.status.toLowerCase()}`}
                  >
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