import { useState } from "react";
import { supabase } from "../SuperbaseClient";
import Transactions from "../components/Transactions";
import Dashboard from "../components/Dashboard";
import Goals from "../components/Goals";

export default function Home({ onLogout }) {
  const [transactions, setTransactions] = useState([]);
  const [showMenu, setShowMenu] = useState(false);

  async function logout() {
    await supabase.auth.signOut();
    onLogout();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-1 sm:p-1 ">
      {/* Header */}
      <div className="flex justify-between items-center mb-8  top-0 z-50 
                      bg-gradient-to-r from-indigo-600 to-blue-500 text-white 
                      rounded-2xl px-6 py-4 shadow-lg">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Finance Dashboard
        </h1>

        {/* User Profile + Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-blue-400 
                       text-white font-bold flex items-center justify-center shadow-md 
                       hover:scale-105 transition-all"
          >
            U
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg py-2 z-50 animate-fadeIn border border-gray-100">
              <button
                onClick={logout}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column → Summary + Transactions */}
        <div className="flex flex-col gap-6">
          {/* Dashboard Summary */}
          <div className="bg-white rounded-2xl shadow-lg border border-indigo-50 hover:shadow-xl transition-all">
            <Dashboard transactions={transactions} summaryOnly />
          </div>

          {/* Transactions */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all flex flex-col max-h-[600px] overflow-y-auto">
            <div className="px-6 pt-4 text-lg font-semibold text-gray-700 border-b">
              Transactions
            </div>
            <Transactions onData={setTransactions} />
          </div>
        </div>

        {/* Right Column → Goals */}
        <div className="bg-white rounded-2xl shadow-lg border border-indigo-50 hover:shadow-xl transition-all">
          <Goals />
        </div>
      </div>
    </div>
  );
}
