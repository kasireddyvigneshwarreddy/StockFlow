
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { salesData } from "../data/salesData";

function SalesChart() {
  return (
    <div className="panel sales-panel">
      <div className="panel-header">
        <div>
          <h3>Sales Overview</h3>
          <p>Monthly sales and purchase performance</p>
        </div>
      </div>

      <div className="sales-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={salesData}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `${value / 1000}k`} />
            <Tooltip formatter={(value) => `₹${value.toLocaleString("en-IN")}`} />
            <Legend />

            <Area
              type="monotone"
              dataKey="sales"
              name="Sales"
              stroke="#2563eb"
              strokeWidth={3}
              fill="url(#salesFill)"
            />

            <Area
              type="monotone"
              dataKey="purchases"
              name="Purchases"
              stroke="#8b5cf6"
              strokeWidth={2}
              fill="none"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SalesChart;
