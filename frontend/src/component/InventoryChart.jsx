import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import { inventoryDistribution } from "../data/inventoryDistribution";

const COLORS = ["#2563eb", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];

function InventoryChart() {
  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3>Inventory Distribution</h3>
          <p>Products across different categories</p>
        </div>
      </div>

      <div className="sales-chart">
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
      </div>
    </div>
  );
}

export default InventoryChart;