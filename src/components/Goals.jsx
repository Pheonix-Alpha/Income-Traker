import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import { FaPiggyBank, FaPlane, FaLaptop, FaCarSide, FaPlus } from "react-icons/fa";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const ICONS = { FaPiggyBank, FaPlane, FaLaptop, FaCarSide };
const COLORS = ["#fce7f3", "#e0f2fe", "#d1fae5", "#fff7ed"]; // soft pastel colors

function pickIcon(title) {
  const lower = title.toLowerCase();
  if (lower.includes("trip") || lower.includes("vacation") || lower.includes("travel")) return "FaPlane";
  if (lower.includes("laptop") || lower.includes("computer") || lower.includes("macbook")) return "FaLaptop";
  if (lower.includes("car") || lower.includes("bike") || lower.includes("vehicle")) return "FaCarSide";
  return "FaPiggyBank";
}

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => {
    fetchGoals();
    fetchTransactions();
  }, []);

  async function fetchGoals() {
    const { data, error } = await supabase.from("goals").select("*").order("id");
    if (!error) setGoals(data || []);
  }

  async function fetchTransactions() {
    const { data, error } = await supabase.from("transactions").select("amount, category, type");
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
      .insert([{ title, target: Number(target), saved: 0, deadline, icon }])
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
      .eq("id", goal.id);
    if (!error) fetchGoals();
  }

  async function deleteGoal(goalId) {
    const confirmDelete = confirm("Are you sure you want to delete this goal?");
    if (!confirmDelete) return;

    const { error } = await supabase.from("goals").delete().eq("id", goalId);
    if (!error) fetchGoals();
  }

  async function addSavings(goalId, currentSaved) {
    const amount = prompt("Enter amount to add:");
    if (!amount) return;
    const newSaved = currentSaved + Number(amount);

    const { error } = await supabase.from("goals").update({ saved: newSaved }).eq("id", goalId);
    if (!error) fetchGoals();
  }

  const insights = goals.map((goal) => {
    const percent = Math.round((goal.saved / goal.target) * 100);
    let prediction = "N/A";
    if (goal.saved > 0) {
      const monthlyRate = goal.saved / 6;
      if (monthlyRate > 0) {
        const monthsLeft = Math.ceil((goal.target - goal.saved) / monthlyRate);
        prediction = `${monthsLeft} months`;
      }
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
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 px-2">Goals</h2>
        <button
          onClick={addGoal}
          className="bg-blue-500 text-white px-3 py-1 rounded-full hover:bg-blue-600 transition"
        >
          +
        </button>
      </div>

      {/* Slideable Cards */}
      <div className="relative w-full overflow-hidden">
        {currentIndex > 0 && (
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-2 rounded-full shadow z-10"
          >
            ◀
          </button>
        )}

        <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${currentIndex * 220}px)` }}>
          {insights.map((goal, idx) => {
            const Icon = ICONS[goal.icon] || FaPiggyBank;
            const bgColor = COLORS[idx % COLORS.length];
            return (
              <div key={goal.id} className={`p-3 rounded-xl shadow w-52 flex-shrink-0 mx-2 flex flex-col`} style={{ backgroundColor: bgColor }}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-blue-600" />
                  <h4 className="font-semibold text-gray-700 text-sm">{goal.title}</h4>

                  {/* Dropdown "+" */}
                  <div className="ml-auto relative">
                    <button onClick={() => setOpenMenu(openMenu === goal.id ? null : goal.id)} className="p-1 bg-gray-300 rounded-full hover:bg-gray-400">
                      <FaPlus className="w-3 h-3 text-gray-700" />
                    </button>
                    {openMenu === goal.id && (
                      <div className="absolute right-0 mt-1 bg-white shadow-md rounded-lg w-32 z-20">
                        <button onClick={() => addSavings(goal.id, goal.saved)} className="block w-full text-left px-3 py-1 text-sm hover:bg-gray-100">Add Savings</button>
                        <button onClick={() => editGoal(goal)} className="block w-full text-left px-3 py-1 text-sm hover:bg-gray-100">Edit</button>
                        <button onClick={() => deleteGoal(goal.id)} className="block w-full text-left px-3 py-1 text-sm hover:bg-gray-100 text-red-500">Delete</button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs text-gray-500">Saved: ₹{goal.saved} / ₹{goal.target}</p>
                <p className="text-xs text-gray-400">Deadline: {goal.deadline || "N/A"}</p>

                <div className="w-full bg-gray-200 h-2 rounded-full mt-2">
                  <div
                    className={`h-2 rounded-full ${goal.percent < 50 ? "bg-red-400" : goal.percent < 80 ? "bg-yellow-400" : "bg-green-500"}`}
                    style={{ width: `${goal.percent}%` }}
                  />
                </div>
                <p className="text-xs text-indigo-500 mt-1">Prediction: {goal.prediction}</p>
              </div>
            );
          })}
        </div>

        {currentIndex < goals.length - 1 && (
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-2 rounded-full shadow z-10"
          >
            ▶
          </button>
        )}
      </div>

      {/* Insights Section */}
      <div className="bg-gray-50 p-4 rounded-xl shadow space-y-3">
        <h3 className="text-lg font-semibold">Insights</h3>
        <h4 className="text-sm font-medium text-gray-600 mb-2">Top Spending Categories</h4>
        {topCategories.length === 0 ? (
          <p className="text-gray-500 text-sm">No spending data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={topCategories.map(([cat, amount]) => ({ name: cat, value: amount }))}
              margin={{ top: 10, right: 0, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value}`} />
              <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
