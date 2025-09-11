import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function StockGraph({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="period" stroke="#d1d5db" />
        <YAxis stroke="#d1d5db" />
        <Tooltip
          contentStyle={{ backgroundColor: "#1f2937", border: "none" }}
          itemStyle={{ color: "#f9fafb" }}
        />
        <Legend wrapperStyle={{ color: "#f9fafb" }} />
        <Line type="monotone" dataKey="income" stroke="#82ca9d" strokeWidth={2} />
        <Line type="monotone" dataKey="expense" stroke="#ff7f50" strokeWidth={2} />
        <Line type="monotone" dataKey="balance" stroke="#8884d8" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}
