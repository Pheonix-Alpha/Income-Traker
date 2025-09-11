import { useState, useEffect, useMemo } from "react";
import { supabase } from "../SuperbaseClient";
import { FiPlus } from "react-icons/fi";

export default function Transactions({ onData, user, darkMode }) {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "expense", category: "", amount: "", description: "" });
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState({ type: "all", from: "", to: "" });
  const [filterOpen, setFilterOpen] = useState(false);

  // Fetch transactions once
  const fetchTransactions = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) console.error(error);
    setTransactions(data || []);
    onData(data || []);
  };

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  // Filter transactions
  useEffect(() => {
    let result = [...transactions];
    if (filter.type !== "all") result = result.filter((tx) => tx.type === filter.type);
    if (filter.from) result = result.filter((tx) => new Date(tx.date) >= new Date(filter.from));
    if (filter.to) result = result.filter((tx) => new Date(tx.date) <= new Date(filter.to));
    setFilteredTransactions(result);
  }, [filter, transactions]);

  const resetForm = () => setForm({ type: "expense", category: "", amount: "", description: "" });

  const addOrUpdateTransaction = async () => {
    if (!user) return;

    if (editId) {
      await supabase.from("transactions").update({ ...form }).eq("id", editId);
      setEditId(null);
    } else {
      await supabase.from("transactions").insert([{ ...form, user_id: user.id, date: new Date().toISOString() }]);
    }

    resetForm();
    setShowForm(false);
    fetchTransactions();
  };

  const startEdit = (tx) => {
    setEditId(tx.id);
    setForm({ ...tx });
    setShowForm(true);
  };

  const deleteTransaction = async (id) => {
    await supabase.from("transactions").delete().eq("id", id);
    fetchTransactions();
  };

  return (
    <div className={`space-y-6 p-4 sm:p-6 rounded-2xl shadow-md ${darkMode ? "bg-gray-900 text-gray-200" : "bg-white text-gray-800"}`}>

      {/* Filter Modal */}
      {filterOpen && (
        <FilterModal filter={filter} setFilter={setFilter} onClose={() => setFilterOpen(false)} />
      )}

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Transactions</h3>
        <div className="flex gap-2">
          <button onClick={() => setFilterOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">Filter</button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium transition">
            <FiPlus className="w-5 h-5" /> {showForm ? "Close" : "Add"}
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
          <input placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200" />
          <input placeholder="Amount" type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200" />
          <input placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 col-span-2 lg:col-span-3 w-full bg-gray-900 text-gray-200" />
          <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <button onClick={addOrUpdateTransaction} className={`flex-1 px-4 py-2 rounded-lg text-white ${editId ? "bg-yellow-500 hover:bg-yellow-600" : "bg-blue-600 hover:bg-blue-700"}`}>
            {editId ? "Update" : "Add"}
          </button>
        </div>
      )}

      {/* Transactions Table */}
      {filteredTransactions.length > 0 ? (
  <div className="overflow-x-auto">
    {/* Header */}
    <div className="hidden sm:grid grid-cols-5 font-semibold text-gray-300 text-sm mb-2 px-2">
      <span>Name</span>
      <span>Type</span>
      <span>Date</span>
      <span className="text-right">Amount</span>
      <span className="text-center">Actions</span>
    </div>

    {/* Transactions */}
    {filteredTransactions.map(tx => {
      const dateObj = new Date(tx.date);
      return (
        <div
          key={tx.id}
          className="flex flex-col sm:grid sm:grid-cols-5 sm:items-center px-2 py-3 rounded-lg hover:bg-gray-700 transition gap-1 sm:gap-0"
        >
          {/* Mobile view */}
          <div className="flex justify-between sm:hidden mb-1">
            <span className="font-medium text-gray-200">{tx.category}</span>
            <span className={`text-sm font-medium ${tx.type === "expense" ? "text-red-400" : "text-green-400"}`}>{tx.type}</span>
          </div>

          <span className="hidden sm:block font-medium text-gray-200">{tx.category}</span>
          <span className="hidden sm:block text-sm font-medium text-gray-200">{tx.type}</span>
          <span className="text-xs text-gray-400">{dateObj.toLocaleDateString()} {dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          <span className="text-right font-semibold text-gray-200">₹{tx.amount}</span>
          <div className="flex justify-end gap-2 mt-1 sm:mt-0">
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
  );
}

// Optional: FilterModal component
function FilterModal({ filter, setFilter, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl shadow-lg p-6 w-80 relative text-gray-200">
        <h3 className="text-lg font-semibold mb-4">Filter Transactions</h3>
        <div className="space-y-3">
          <select value={filter.type} onChange={e => setFilter({ ...filter, type: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200">
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input type="datetime-local" value={filter.from} onChange={e => setFilter({ ...filter, from: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200" />
          <input type="datetime-local" value={filter.to} onChange={e => setFilter({ ...filter, to: e.target.value })} className="border border-gray-700 rounded-lg px-3 py-2 w-full bg-gray-900 text-gray-200" />
        </div>
        <div className="flex justify-between mt-4">
          <button onClick={() => { setFilter({ type: "all", from: "", to: "" }); onClose(); }} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-2 rounded-lg transition">Clear</button>
          <button onClick={onClose} className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition">Apply</button>
        </div>
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-gray-200 font-bold">✕</button>
      </div>
    </div>
  );
}
