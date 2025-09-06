import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

export default function Dashboard({ transactions }) {
  // Calculate totals
  let totalIncome = 0;
  let totalExpense = 0;

  const expenses = {};
  const incomes = {};

  transactions.forEach((tx) => {
    const amount = Number(tx.amount);
    if (tx.type === "expense") {
      totalExpense += amount;
      expenses[tx.category] = (expenses[tx.category] || 0) + amount;
    } else {
      totalIncome += amount;
      incomes[tx.category] = (incomes[tx.category] || 0) + amount;
    }
  });

  const balance = totalIncome - totalExpense;

  const expenseData = Object.keys(expenses).map((cat) => ({
    name: cat,
    value: expenses[cat],
  }));

  const incomeData = Object.keys(incomes).map((cat) => ({
    name: cat,
    value: incomes[cat],
  }));

  // Monthly Income vs Expense Bar Chart
  const monthlyData = {};
  transactions.forEach((tx) => {
    const month = new Date(tx.date).toLocaleString("default", {
      month: "short",
      year: "numeric",
    });
    if (!monthlyData[month]) monthlyData[month] = { month, income: 0, expense: 0 };
    monthlyData[month][tx.type] += Number(tx.amount);
  });
  const barData = Object.values(monthlyData);

  const pieColors = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f50", "#8dd1e1"];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-green-100 p-5 rounded-2xl shadow-md text-center hover:scale-105 transition-transform">
          <h4 className="text-sm font-medium text-gray-600">Total Income</h4>
          <p className="text-xl font-bold text-green-700">₹{totalIncome}</p>
        </div>
        <div className="bg-red-100 p-5 rounded-2xl shadow-md text-center hover:scale-105 transition-transform">
          <h4 className="text-sm font-medium text-gray-600">Total Expense</h4>
          <p className="text-xl font-bold text-red-700">₹{totalExpense}</p>
        </div>
        <div className="bg-indigo-100 p-5 rounded-2xl shadow-md text-center hover:scale-105 transition-transform">
          <h4 className="text-sm font-medium text-gray-600">Balance</h4>
          <p className="text-xl font-bold text-indigo-700">₹{balance}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center hover:shadow-xl transition-shadow">
          <h3 className="text-lg font-medium mb-2">Expense Breakdown</h3>
          {expenseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={expenseData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={index} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 mt-4">No expenses yet.</p>
          )}
        </div>

        {/* Income Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center hover:shadow-xl transition-shadow">
          <h3 className="text-lg font-medium mb-2">Income Breakdown</h3>
          {incomeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={incomeData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {incomeData.map((entry, index) => (
                    <Cell key={index} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 mt-4">No incomes yet.</p>
          )}
        </div>
      </div>

      {/* Monthly Income vs Expense Bar Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-shadow">
        <h3 className="text-lg font-medium mb-2 text-center">Monthly Income vs Expenses</h3>
        {barData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" fill="#82ca9d" />
              <Bar dataKey="expense" fill="#ff7f50" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 mt-4 text-center">No transactions yet.</p>
        )}
      </div>
    </div>
  );
}
