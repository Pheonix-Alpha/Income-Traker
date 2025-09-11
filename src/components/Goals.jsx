import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
 import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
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
  const totalTarget = goals.reduce((sum, g) => sum + g.target, 0);
const totalSaved = goals.reduce((sum, g) => sum + g.saved, 0);
const overallPercent = totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0;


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

async function addSavings(goalId, currentSaved, target) {
  const amount = prompt("Enter amount to add:");
  if (!amount) return;

  // Ensure the new saved amount doesn't exceed the goal's target
  let newSaved = currentSaved + Number(amount);
  if (newSaved > target) newSaved = target;

  const { error } = await supabase
    .from("goals")
    .update({ saved: newSaved })
    .eq("id", goalId)
    .eq("user_id", user.id);

  if (!error) fetchGoals();
}



const insights = goals.map((goal) => {
  const percent = Math.round((goal.saved / goal.target) * 100);

  // Calculate monthly net savings
  const monthlyTotals = {};
  transactions.forEach((t) => {
    if (t.type === "income" || t.type === "expense") {
      const month = new Date(t.date).toISOString().slice(0, 7);
      if (!monthlyTotals[month]) monthlyTotals[month] = 0;
      monthlyTotals[month] += t.type === "income" ? t.amount : -t.amount;
    }
  });

  const months = Object.keys(monthlyTotals).sort();
  const recentMonths = months.slice(-6);

  let totalWeighted = 0;
  let totalWeight = 0;
  recentMonths.forEach((m, idx) => {
    const weight = idx + 1;
    totalWeighted += monthlyTotals[m] * weight;
    totalWeight += weight;
  });

  const avgMonthlySavings = totalWeight > 0 ? totalWeighted / totalWeight : 0;
  const remaining = goal.target - goal.saved;

  let prediction = "N/A";
  if (avgMonthlySavings <= 0) prediction = "Goal at risk";
  else if (remaining <= avgMonthlySavings) prediction = "< 1 month";
  else {
    const monthsLeft = Math.ceil(remaining / avgMonthlySavings);
    prediction = `${monthsLeft} month${monthsLeft > 1 ? "s" : ""}`;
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

  const totalRemaining = goals.reduce((sum, g) => sum + Math.max(g.target - g.saved, 0), 0);

let overallPrediction = "N/A";
if (totalRemaining > 0 && totalSaved > 0) {
  const monthlyTotals = {};
  transactions.forEach((t) => {
    if (t.type === "income" || t.type === "expense") {
      const month = new Date(t.date).toISOString().slice(0, 7);
      if (!monthlyTotals[month]) monthlyTotals[month] = 0;
      monthlyTotals[month] += t.type === "income" ? t.amount : -t.amount;
    }
  });

  const months = Object.keys(monthlyTotals).sort().slice(-6);
  let totalWeighted = 0, totalWeight = 0;
  months.forEach((m, idx) => {
    const weight = idx + 1;
    totalWeighted += monthlyTotals[m] * weight;
    totalWeight += weight;
  });
  const avgMonthlyTotal = totalWeight > 0 ? totalWeighted / totalWeight : 0;

  if (avgMonthlyTotal <= 0) overallPrediction = "Goal at risk";
  else if (totalRemaining <= avgMonthlyTotal) overallPrediction = "< 1 month";
  else {
    const monthsLeft = Math.ceil(totalRemaining / avgMonthlyTotal);
    overallPrediction = `${monthsLeft} month${monthsLeft > 1 ? "s" : ""}`;
  }
}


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
  onClick={() => addSavings(goal.id, goal.saved, goal.target)}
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
<div className="bg-gray-800 p-4 rounded-xl shadow flex flex-col space-y-3">
  <h3 className="text-lg font-semibold">Overall Goal Completion</h3>

  {/* Progress Bar */}
  <p className="text-sm text-gray-400">
    Saved ₹{totalSaved} of ₹{totalTarget}
  </p>
  <div className="w-full bg-gray-700 h-4 rounded-full">
    <div
      className={`h-4 rounded-full ${
        overallPercent < 50
          ? "bg-red-500"
          : overallPercent < 80
          ? "bg-yellow-500"
          : "bg-green-500"
      }`}
      style={{ width: `${overallPercent}%` }}
    />
  </div>
  <p className="text-sm text-gray-400 mt-2">
  Predicted Completion: <span className="text-indigo-400">{overallPrediction}</span>
</p>


  {/* Mini Stats */}
  <div className="grid grid-cols-3 gap-4 text-center mt-3">
    <div>
      <p className="text-xs text-gray-400">Completed</p>
      <p className="font-semibold text-green-400">
        {goals.filter((g) => g.saved >= g.target).length}
      </p>
    </div>
    <div>
      <p className="text-xs text-gray-400">In Progress</p>
      <p className="font-semibold text-yellow-400">
        {goals.filter((g) => g.saved < g.target).length}
      </p>
    </div>
    <div>
      <p className="text-xs text-gray-400">Top Goal</p>
      <p className="font-semibold text-blue-400">
        {goals.length > 0
          ? goals.reduce((max, g) => (g.saved > max.saved ? g : max), goals[0]).title
          : "N/A"}
      </p>
    </div>
  </div>
</div>




    


<div className="bg-gray-800 p-4 rounded-xl shadow space-y-3">
  <h3 className="text-lg font-semibold">Insights</h3>
  <h4 className="text-sm font-medium text-gray-300 mb-2">
    Top Spending Categories
  </h4>

  {topCategories.length === 0 ? (
    <p className="text-gray-400 text-sm">No spending data yet</p>
  ) : (
    <ResponsiveContainer width="100%" height={250}>
  <PieChart>
    <Pie
      data={topCategories.map(([cat, amount]) => ({ name: cat, value: amount }))}
      dataKey="value"
      nameKey="name"
      cx="50%"
      cy="50%"
      outerRadius={80}
      fill="#8884d8"
      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
    >
      {topCategories.map(([_, amount], index) => (
        <Cell
          key={`cell-${index}`}
          fill={["#4f46e5", "#6366f1", "#818cf8"][index % 3]}
        />
      ))}
    </Pie>
    <Tooltip
      formatter={(value) => `₹${value}`}
      contentStyle={{ backgroundColor: "#1f2937", color: "#f3f4f6" }}
    />
  </PieChart>
</ResponsiveContainer>

  )}
</div>

    </div>
  );
}
