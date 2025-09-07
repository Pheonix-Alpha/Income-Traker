import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import {
  FaPiggyBank,
  FaPlane,
  FaLaptop,
  FaCarSide,
  FaPlus,
  FaHome,
  FaDollyFlatbed,
  FaBook,
  FaCapsules,
  FaGlassCheers,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const ICONS = {
  FaPiggyBank,
  FaPlane,
  FaLaptop,
  FaCarSide,
  FaHome,
  FaDollyFlatbed,
  FaBook,
  FaCapsules,
  FaGlassCheers,
};
const COLORS = ["#1f2937", "#374151", "#4b5563", "#6b7280"]; // Darker shades for cards

function pickIcon(title) {
  const lower = title.toLowerCase();

  if (lower.includes("trip") || lower.includes("vacation") || lower.includes("travel"))
    return "FaPlane";
  if (lower.includes("laptop") || lower.includes("computer") || lower.includes("macbook"))
    return "FaLaptop";
  if (lower.includes("car") || lower.includes("bike") || lower.includes("vehicle"))
    return "FaCarSide";
  if (lower.includes("home") || lower.includes("house") || lower.includes("apartment"))
    return "FaHome";
  if (lower.includes("shopping") || lower.includes("clothes") || lower.includes("fashion"))
    return "FaDollyFlatbed";
  if (lower.includes("education") || lower.includes("course") || lower.includes("study"))
    return "FaBook";
  if (lower.includes("health") || lower.includes("gym") || lower.includes("fitness"))
    return "FaCapsules";
  if (lower.includes("gift") || lower.includes("present")) return "FaPiggyBank";
  if (lower.includes("food") || lower.includes("restaurant") || lower.includes("dining"))
    return "FaGlassCheers";

  return "FaPiggyBank"; // default icon
}

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const [user, setUser] = useState(null);

  // 🔹 Get logged-in user
  useEffect(() => {
    async function fetchUser() {
      const { data, error } = await supabase.auth.getUser();
      if (!error) setUser(data.user);
    }
    fetchUser();
  }, []);

  // 🔹 Fetch goals & transactions for this user
  useEffect(() => {
    if (user) {
      fetchGoals();
      fetchTransactions();
    }
  }, [user]);

  async function fetchGoals() {
    const { data, error } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id) // ✅ only user’s goals
      .order("id");
    if (!error) setGoals(data || []);
  }

  async function fetchTransactions() {
    const { data, error } = await supabase
      .from("transactions")
      .select("amount, category, type, date")
      .eq("user_id", user.id); // ✅ only user’s transactions
    if (!error) setTransactions(data || []);
  }

  async function addGoal() {
    const title = prompt("Enter goal name:");
    const target = prompt("Enter target amount:");
    const deadline = prompt("Enter deadline (YYYY-MM-DD):");
    if (!title || !target) return;

    const icon = pickIcon(title);
    const { data, error } = await supabase
      .from("goals")
      .insert([
        { title, target: Number(target), saved: 0, deadline, icon, user_id: user.id }, // ✅ attach user_id
      ])
      .select();
    if (!error) setGoals([...goals, ...data]);
  }

  async function editGoal(goal) {
    const title = prompt("Edit goal name:", goal.title);
    const target = prompt("Edit target amount:", goal.target);
    const deadline = prompt("Edit deadline (YYYY-MM-DD):", goal.deadline);
    if (!title || !target) return;

    const icon = pickIcon(title);
    const { error } = await supabase
      .from("goals")
      .update({ title, target: Number(target), deadline, icon })
      .eq("id", goal.id)
      .eq("user_id", user.id); // ✅ secure update
    if (!error) fetchGoals();
  }

  async function deleteGoal(goalId) {
    const confirmDelete = confirm("Are you sure you want to delete this goal?");
    if (!confirmDelete) return;

    const { error } = await supabase
      .from("goals")
      .delete()
      .eq("id", goalId)
      .eq("user_id", user.id); // ✅ secure delete
    if (!error) fetchGoals();
  }

  async function addSavings(goalId, currentSaved) {
    const amount = prompt("Enter amount to add:");
    if (!amount) return;
    const newSaved = currentSaved + Number(amount);

    const { error } = await supabase
      .from("goals")
      .update({ saved: newSaved })
      .eq("id", goalId)
      .eq("user_id", user.id); // ✅ secure update
    if (!error) fetchGoals();
  }

  const insights = goals.map((goal) => {
    const percent = Math.round((goal.saved / goal.target) * 100);

    // 🔹 Use transaction history for better monthly savings prediction
    const monthlyTotals = {};
    transactions.forEach((t) => {
      if (t.type === "income" || t.type === "expense") {
        const month = new Date(t.date).toISOString().slice(0, 7); // YYYY-MM
        if (!monthlyTotals[month]) monthlyTotals[month] = 0;
        monthlyTotals[month] += t.type === "income" ? t.amount : -t.amount;
      }
    });

    const months = Object.keys(monthlyTotals).sort();
    const recentMonths = months.slice(-6); // last 6 months
    const avgMonthlySavings =
      recentMonths.length > 0
        ? recentMonths.reduce((sum, m) => sum + monthlyTotals[m], 0) /
          recentMonths.length
        : 0;

    let prediction = "N/A";
    if (avgMonthlySavings > 0) {
      const monthsLeft = Math.ceil((goal.target - goal.saved) / avgMonthlySavings);
      prediction = `${monthsLeft} months`;
    }

    return { ...goal, percent, prediction };
  });

  const categoryTotals = {};
  transactions.forEach((t) => {
    if (t.type === "expense") {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    }
  });
  const topCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const next = () => {
    if (currentIndex < goals.length - 1) setCurrentIndex(currentIndex + 1);
  };
  const prev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  return (
    <div className="bg-gray-900 rounded-2xl shadow-lg p-6 space-y-6 text-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold px-2">Goals</h2>
        <button
          onClick={addGoal}
          className="bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700 transition"
        >
          +
        </button>
      </div>

      {/* Slideable Cards */}
      <div className="relative w-full overflow-hidden">
        {currentIndex > 0 && (
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-gray-700 hover:bg-gray-600 p-2 rounded-full shadow z-10"
          >
            <FiArrowLeft className="w-6 h-6 text-gray-200" />
          </button>
        )}

        <div
          className="flex transition-transform duration-500"
          style={{ transform: `translateX(-${currentIndex * 220}px)` }}
        >
          {insights.map((goal, idx) => {
            const Icon = ICONS[goal.icon] || FaPiggyBank;
            const bgColor = COLORS[idx % COLORS.length];
            return (
              <div
                key={goal.id}
                className={`p-3 rounded-xl shadow w-52 flex-shrink-0 mx-2 flex flex-col`}
                style={{ backgroundColor: bgColor }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-blue-400" />
                  <h4 className="font-semibold text-gray-200 text-sm">{goal.title}</h4>

                  {/* Dropdown "+" */}
                  <div className="ml-auto relative">
                    <button
                      onClick={() =>
                        setOpenMenu(openMenu === goal.id ? null : goal.id)
                      }
                      className="p-1 bg-gray-700 rounded-full hover:bg-gray-600"
                    >
                      <FaPlus className="w-3 h-3 text-gray-200" />
                    </button>
                    {openMenu === goal.id && (
                      <div className="absolute right-0 mt-1 bg-gray-800 shadow-md rounded-lg w-32 z-20 text-gray-200">
                        <button
                          onClick={() => addSavings(goal.id, goal.saved)}
                          className="block w-full text-left px-3 py-1 text-sm hover:bg-gray-700"
                        >
                          Add Savings
                        </button>
                        <button
                          onClick={() => editGoal(goal)}
                          className="block w-full text-left px-3 py-1 text-sm hover:bg-gray-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteGoal(goal.id)}
                          className="block w-full text-left px-3 py-1 text-sm hover:bg-gray-700 text-red-500"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs text-gray-400">
                  Saved: ₹{goal.saved} / ₹{goal.target}
                </p>
                <p className="text-xs text-gray-500">
                  Deadline: {goal.deadline || "N/A"}
                </p>

                <div className="w-full bg-gray-700 h-2 rounded-full mt-2">
                  <div
                    className={`h-2 rounded-full ${
                      goal.percent < 50
                        ? "bg-red-500"
                        : goal.percent < 80
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                    style={{ width: `${goal.percent}%` }}
                  />
                </div>
                <p className="text-xs text-indigo-400 mt-1">
                  Prediction: {goal.prediction}
                </p>
              </div>
            );
          })}
        </div>

        {currentIndex < goals.length - 1 && (
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-gray-700 hover:bg-gray-600 p-2 rounded-full shadow z-10"
          >
            <FiArrowRight className="w-6 h-6 text-gray-200" />
          </button>
        )}
      </div>

      {/* Insights Section */}
      <div className="bg-gray-800 p-4 rounded-xl shadow space-y-3">
        <h3 className="text-lg font-semibold">Insights</h3>
        <h4 className="text-sm font-medium text-gray-300 mb-2">
          Top Spending Categories
        </h4>
        {topCategories.length === 0 ? (
          <p className="text-gray-400 text-sm">No spending data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={topCategories.map(([cat, amount]) => ({
                name: cat,
                value: amount,
              }))}
              margin={{ top: 10, right: 0, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
              <XAxis dataKey="name" stroke="#d1d5db" />
              <YAxis stroke="#d1d5db" />
              <Tooltip
                formatter={(value) => `₹${value}`}
                contentStyle={{
                  backgroundColor: "#1f2937",
                  color: "#f3f4f6",
                }}
              />
              <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
