import { useState } from "react";
import { supabase } from "../SuperbaseClient";
import Transactions from "../components/Transactions";
import Dashboard from "../components/Dashboard";

export default function Home({ onLogout }) {
  const [transactions, setTransactions] = useState([]);

  async function logout() {
    await supabase.auth.signOut();
    onLogout();
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-10">
      {/* Header */}
      <div className="flex flex-row sm:flex-row items-center justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-0">
          Finance Dashboard
        </h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>

      {/* Dashboard & Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dashboard Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">
          <Dashboard transactions={transactions} />
        </div>

        {/* Transactions Form & List */}
        <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col max-h-[600px] overflow-y-auto">
          <Transactions onData={setTransactions} />
        </div>
      </div>
    </div>
  );
}
