import { useState } from "react";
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
  const [currentChart, setCurrentChart] = useState(0);

  // Totals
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

  // Chart data
  const expenseData = Object.keys(expenses).map((cat) => ({
    name: cat,
    value: expenses[cat],
  }));
  const incomeData = Object.keys(incomes).map((cat) => ({
    name: cat,
    value: incomes[cat],
  }));

  const monthlyData = {};
  transactions.forEach((tx) => {
    const month = new Date(tx.date).toLocaleString("default", {
      month: "short",
      year: "numeric",
    });
    if (!monthlyData[month])
      monthlyData[month] = { month, income: 0, expense: 0 };
    monthlyData[month][tx.type] += Number(tx.amount);
  });
  const barData = Object.values(monthlyData);

  const pieColors = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f50", "#8dd1e1"];

  // Chart slides
  const charts = [
    {
      title: "Expense Breakdown",
      content:
        expenseData.length > 0 ? (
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
                  <Cell
                    key={index}
                    fill={pieColors[index % pieColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 mt-4">No expenses yet.</p>
        ),
    },
    {
      title: "Income Breakdown",
      content:
        incomeData.length > 0 ? (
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
                  <Cell
                    key={index}
                    fill={pieColors[index % pieColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 mt-4">No incomes yet.</p>
        ),
    },
    {
      title: "Monthly Income vs Expenses",
      content:
        barData.length > 0 ? (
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
          <p className="text-gray-500 mt-4 text-center">
            No transactions yet.
          </p>
        ),
    },
  ];

  const nextChart = () =>
    setCurrentChart((prev) => (prev + 1) % charts.length);
  const prevChart = () =>
    setCurrentChart((prev) =>
      prev === 0 ? charts.length - 1 : prev - 1
    );

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col lg:flex-row gap-6">

 {/* Chart (right on large, bottom on small) */}

       <div className="flex-1 flex flex-col items-center">
        <h3 className="text-lg font-medium mb-2">
          {charts[currentChart].title}
        </h3>
        <div className="relative w-full flex items-center justify-center">
          {/* Prev button */}
          <button
            onClick={prevChart}
            className="absolute left-0 bg-gray-200 hover:bg-gray-300 p-2 rounded-full shadow"
          >
            ◀
          </button>

          {/* Chart */}
          <div className="w-full">{charts[currentChart].content}</div>

          {/* Next button */}
          <button
            onClick={nextChart}
            className="absolute right-0 bg-gray-200 hover:bg-gray-300 p-2 rounded-full shadow"
          >
            ▶
          </button>
        </div>
      </div>




      {/* Summary (left on large, top on small) */}


      <div className="flex flex-col gap-4 w-full lg:w-1/3">
        <div className="bg-green-100 p-4 rounded-2xl shadow-md text-center">
          <h4 className="text-sm font-medium text-gray-600">Total Income</h4>
          <p className="text-xl font-bold text-green-700">₹{totalIncome}</p>
        </div>
        <div className="bg-red-100 p-4 rounded-2xl shadow-md text-center">
          <h4 className="text-sm font-medium text-gray-600">Total Expense</h4>
          <p className="text-xl font-bold text-red-700">₹{totalExpense}</p>
        </div>
        <div className="bg-indigo-100 p-4 rounded-2xl shadow-md text-center">
          <h4 className="text-sm font-medium text-gray-600">Balance</h4>
          <p className="text-xl font-bold text-indigo-700">₹{balance}</p>
        </div>
      </div>

     
     
    </div>
  );
}
