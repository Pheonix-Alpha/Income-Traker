import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";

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
      date: new Date().toISOString() // store timestamp
    }]);

    setForm({ type: "expense", category: "", amount: "", description: "" });
    fetchTransactions();
  }

  // Edit transaction
  function startEdit(tx) {
    setEditId(tx.id);
    setForm({ ...tx });
  }

  async function updateTransaction() {
    await supabase.from("transactions").update({ ...form }).eq("id", editId);
    setEditId(null);
    setForm({ type: "expense", category: "", amount: "", description: "" });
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

      {/* Filter/Search Section */}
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
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-2 rounded-lg transition col-span-1 sm:col-span-1"
        >
          Clear
        </button>
      </div>

 {/* Add/Edit Transaction Section */}
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
  />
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

{/* Transaction List */}
<ul className="space-y-4">
  {filteredTransactions.length > 0 ? (
    filteredTransactions.map((tx) => {
      const dateObj = new Date(tx.date);
      const dateStr = dateObj.toLocaleDateString();
      const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      return (
        <li
          key={tx.id}
          className={`flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl shadow-md border-l-4 transition-transform transform hover:scale-102 ${
            tx.type === "expense"
              ? "bg-red-50 border-red-400"
              : "bg-green-50 border-green-400"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 flex-wrap">
            <span className="font-semibold text-gray-800">{tx.category}</span>
            <span className="text-gray-700 font-medium">₹{tx.amount}</span>
            <span className="text-sm text-gray-500 italic">{tx.description}</span>
            <span className="text-xs text-gray-400">
              {dateStr} at {timeStr}
            </span>
          </div>
          <div className="flex gap-2 mt-2 sm:mt-0 flex-wrap">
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
        </li>
      );
    })
  ) : (
    <li className="text-gray-500 text-center py-4">
      No transactions found for selected filter.
    </li>
  )}
</ul>

    </div>
  );
}
