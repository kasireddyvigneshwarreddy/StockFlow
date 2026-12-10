import { useEffect, useState } from "react";
import { api } from "../services/api";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";


const COLORS = ["#2563eb", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];

function InventoryChart() {
  const [inventoryDistribution, setInventoryDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDistribution() {
      try {
        const first = await api.getProducts({ page: 1, limit: 100 });
        const totalPages = Math.min(first.pagination?.totalPages || 1, 50);
        const remaining = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            api.getProducts({ page: index + 2, limit: 100 })
          )
        );
        const products = [
          ...(first.data || []),
          ...remaining.flatMap((response) => response.data || []),
        ];
        const counts = new Map();
        products.forEach((product) => {
          const category = product.category || "Uncategorized";
          counts.set(category, (counts.get(category) || 0) + 1);
        });
        const distribution = Array.from(counts, ([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);
        if (active) setInventoryDistribution(distribution);
      } catch (err) {
        if (active) setError(err.message || "Unable to load inventory distribution.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDistribution();
    return () => { active = false; };
  }, []);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3>Inventory Distribution</h3>
          <p>Products across different categories</p>
        </div>
      </div>

      {error && <p className="product-form-error" role="alert">{error}</p>}
      {loading ? <p>Loading inventory distribution...</p> : inventoryDistribution.length === 0 ? <p>No inventory categories found.</p> : <div className="sales-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={inventoryDistribution}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={85}
              paddingAngle={3}
              label
            >
              {inventoryDistribution.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>}
    </div>
  );
}

export default InventoryChart;