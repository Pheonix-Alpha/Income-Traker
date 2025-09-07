import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import { FiPlus } from "react-icons/fi";

export default function Transactions({ onData }) {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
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
    <div className="space-y-6 p-4 sm:p-6 bg-white rounded-2xl shadow-md">
      {/* Filter Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={filter.type}
          onChange={(e) => setFilter({ ...filter, type: e.target.value })}
          className="border rounded-lg px-3 py-2"
        >
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <input
          type="datetime-local"
          value={filter.from}
          onChange={(e) => setFilter({ ...filter, from: e.target.value })}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="datetime-local"
          value={filter.to}
          onChange={(e) => setFilter({ ...filter, to: e.target.value })}
          className="border rounded-lg px-3 py-2"
        />

        <button
          onClick={() => setFilter({ type: "all", from: "", to: "" })}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-2 rounded-lg transition"
        >
          Clear
        </button>
      </div>

      {/* Transaction History Table */}
      <div className="bg-gray-50 rounded-xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-700">
            Transactions History
          </h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1 text-indigo-600 font-medium hover:text-indigo-800 transition"
          >
            <FiPlus className="w-5 h-5" />
            {showForm ? "Close" : "Add"}
          </button>
        </div>

        {/* Add/Edit Transaction Section (toggle) */}
        {showForm && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
            <input
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="border rounded-lg px-3 py-2 w-full"
            />
            <input
              placeholder="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="border rounded-lg px-3 py-2 w-full"
            />
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="border rounded-lg px-3 py-2 col-span-2 lg:col-span-3 w-full"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="border rounded-lg px-3 py-2 w-full"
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
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition flex-1"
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
            <div className="grid grid-cols-5 font-semibold text-gray-600 text-sm mb-2 px-2">
              <span>Name</span>
              <span>Type</span>
              <span>Date</span>
              <span className="text-right">Amount</span>
              <span className="text-center">Actions</span>
            </div>

            {filteredTransactions.map((tx) => {
              const dateObj = new Date(tx.date);
              const dateStr = dateObj.toLocaleDateString();
              const timeStr = dateObj.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={tx.id}
                  className="grid grid-cols-5 items-center px-2 py-2 rounded-lg hover:bg-gray-100 transition"
                >
                  <span className="font-medium text-gray-800">
                    {tx.category}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      tx.type === "expense" ? "text-red-500" : "text-green-500"
                    }`}
                  >
                    {tx.type}
                  </span>
                  <span className="text-xs text-gray-500">
                    {dateStr} {timeStr}
                  </span>
                  <span className="text-right font-semibold text-gray-700">
                    ₹{tx.amount}
                  </span>
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => startEdit(tx)}
                      className="text-yellow-600 hover:underline text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTransaction(tx.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">
            No transactions found for selected filter.
          </p>
        )}
      </div>
    </div>
  );
}
