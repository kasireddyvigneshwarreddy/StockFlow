import { useEffect, useState } from "react";
import { AlertTriangle, Package } from "lucide-react";
import { api } from "../services/api";
import { LOW_STOCK_THRESHOLD } from "../constants/inventory";

function LowStockAlerts() {
  const [lowStockData, setLowStockData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.getProducts({ stockStatus: "low", limit: 100 })
      .then((response) => {
        if (active) setLowStockData((response.data || []).map((product) => ({ ...product, minimum: LOW_STOCK_THRESHOLD })));
      })
      .catch((err) => { if (active) setError(err.message || "Unable to load low-stock alerts."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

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

      {error && <p className="product-form-error" role="alert">{error}</p>}

      <div className="low-stock-list">
        {loading ? <p>Loading stock alerts...</p> : lowStockData.length === 0 ? <p>No low-stock products right now.</p> : lowStockData.map((product) => (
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