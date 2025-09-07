import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import { FiPlus } from "react-icons/fi";

export default function Transactions({ onData }) {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: "expense",
    category: "",
    amount: "",
    description: "",
  });
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState({
    type: "all",
    from: "",
    to: "",
  });
  const [showForm, setShowForm] = useState(false);

  // Fetch transactions
  async function fetchTransactions() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      console.error(error.message);
      setTransactions([]);
      onData([]);
    } else {
      setTransactions(data || []);
      onData(data || []);
    }
  }

  // Filter transactions
  useEffect(() => {
    let result = [...transactions];
    if (filter.type !== "all") result = result.filter((tx) => tx.type === filter.type);
    if (filter.from) result = result.filter((tx) => new Date(tx.date) >= new Date(filter.from));
    if (filter.to) result = result.filter((tx) => new Date(tx.date) <= new Date(filter.to));
    setFilteredTransactions(result);
  }, [filter, transactions]);

  // Add transaction
  async function addTransaction() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("transactions").insert([{
      ...form,
      user_id: user.id,
      date: new Date().toISOString(),
    }]);

    setForm({ type: "expense", category: "", amount: "", description: "" });
    setShowForm(false);
    fetchTransactions();
  }

  // Edit transaction
  function startEdit(tx) {
    setEditId(tx.id);
    setForm({ ...tx });
    setShowForm(true);
  }

  async function updateTransaction() {
    await supabase.from("transactions").update({ ...form }).eq("id", editId);
    setEditId(null);
    setForm({ type: "expense", category: "", amount: "", description: "" });
    setShowForm(false);
    fetchTransactions();
  }

  // Delete transaction
  async function deleteTransaction(id) {
    await supabase.from("transactions").delete().eq("id", id);
    fetchTransactions();
  }

  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <div className="space-y-6 p-4 sm:p-6 bg-gray-900 rounded-2xl shadow-md text-gray-200">

      {/* Filter / Search */}
      <div>
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Search
        </button>

        {open && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-xl shadow-lg p-6 w-80 relative text-gray-200">
              <h3 className="text-lg font-semibold mb-4">Filter Transactions</h3>

              <div className="space-y-3">
                <select
                  value={filter.type}
                  onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                  className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200"
                >
                  <option value="all">All</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>

                <input
                  type="datetime-local"
                  value={filter.from}
                  onChange={(e) => setFilter({ ...filter, from: e.target.value })}
                  className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200"
                />
                <input
                  type="datetime-local"
                  value={filter.to}
                  onChange={(e) => setFilter({ ...filter, to: e.target.value })}
                  className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200"
                />

                <div className="flex justify-between mt-4">
                  <button
                    onClick={() => {
                      setFilter({ type: "all", from: "", to: "" });
                      setOpen(false);
                    }}
                    className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-2 rounded-lg transition"
                  >
                    Clear
                  </button>

                  <button
                    onClick={() => setOpen(false)}
                    className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-200 font-bold"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <div className="bg-gray-800 rounded-xl p-4 shadow-sm">

        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Transactions History</h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium transition"
          >
            <FiPlus className="w-5 h-5" />
            {showForm ? "Close" : "Add"}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
            <input
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200"
            />
            <input
              placeholder="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200"
            />
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="border border-gray-700 rounded-lg px-3 py-2 col-span-2 lg:col-span-3 w-full bg-gray-900 text-gray-200"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <div className="flex gap-2 w-full">
              {editId ? (
                <button
                  onClick={updateTransaction}
                  className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition flex-1"
                >
                  Update
                </button>
              ) : (
                <button
                  onClick={addTransaction}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex-1"
                >
                  Add
                </button>
              )}
            </div>
          </div>
        )}

        {/* Table Headers */}
        {filteredTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <div className="grid grid-cols-5 font-semibold text-gray-300 text-sm mb-2 px-2">
              <span>Name</span>
              <span>Type</span>
              <span>Date</span>
              <span className="text-right">Amount</span>
              <span className="text-center">Actions</span>
            </div>

            {filteredTransactions.map((tx) => {
              const dateObj = new Date(tx.date);
              const dateStr = dateObj.toLocaleDateString();
              const timeStr = dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

              return (
                <div
                  key={tx.id}
                  className="grid grid-cols-5 items-center px-2 py-2 rounded-lg hover:bg-gray-700 transition"
                >
                  <span className="font-medium text-gray-200">{tx.category}</span>
                  <span className={`text-sm font-medium ${tx.type === "expense" ? "text-red-400" : "text-green-400"}`}>
                    {tx.type}
                  </span>
                  <span className="text-xs text-gray-400">{dateStr} {timeStr}</span>
                  <span className="text-right font-semibold text-gray-200">₹{tx.amount}</span>
                  <div className="flex justify-center gap-2">
                    <button onClick={() => startEdit(tx)} className="text-yellow-400 hover:underline text-sm">Edit</button>
                    <button onClick={() => deleteTransaction(tx.id)} className="text-red-400 hover:underline text-sm">Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-4">No transactions found for selected filter.</p>
        )}
      </div>
    </div>
  );
}
