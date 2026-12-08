import { AlertTriangle, Package } from "lucide-react";
import { lowStockData } from "../data/lowStockData";

function LowStockAlerts() {
  return (
    <div className="panel low-stock-panel">
      <div className="panel-header">
        <div>
          <h3>Low Stock Alerts</h3>
          <p>Products that need restocking</p>
        </div>

        <span className="low-stock-count">
          {lowStockData.length} Alerts
        </span>
      </div>

      <div className="low-stock-list">
        {lowStockData.map((product) => (
          <div className="low-stock-item" key={product.id}>
            <div className="low-stock-product">
              <div className="low-stock-icon">
                <Package size={20} />
              </div>

              <div>
                <h4>{product.name}</h4>
                <p>{product.category}</p>
              </div>
            </div>

            <div className="stock-details">
              <span className="stock-level">
                {product.stock} left
              </span>
              <span className="minimum-stock">
                Minimum: {product.minimum}
              </span>
            </div>

            <AlertTriangle
              className="stock-warning-icon"
              size={20}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default LowStockAlerts;