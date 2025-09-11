import SummaryCard from "./SummaryCard";

export default function OverviewSection({ totalIncome, totalExpense, balance }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-100 mb-4">Overview</h2>
      <div className="flex flex-col sm:flex-row gap-4">
        <SummaryCard label="Total Income" value={totalIncome} color="text-green-400" />
        <SummaryCard label="Total Expense" value={totalExpense} color="text-red-400" />
        <SummaryCard label="Balance" value={balance} color="text-indigo-400" />
      </div>
    </div>
  );
}
