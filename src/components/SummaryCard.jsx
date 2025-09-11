export default function SummaryCard({ label, value, color }) {
  return (
    <div className="bg-gray-700 p-4 rounded-2xl shadow-md text-center flex-1">
      <h4 className="text-sm font-medium text-gray-200">{label}</h4>
      <p className={`text-xl font-bold ${color}`}>₹{value}</p>
    </div>
  );
}
