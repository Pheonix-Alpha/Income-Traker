import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import Transactions from "../components/Transactions";
import Dashboard from "../components/Dashboard";
import Goals from "../components/Goals";

export default function Home({ onLogout }) {
  const [transactions, setTransactions] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) console.error(error);
      else setUser(user);
    }
    fetchUser();
  }, []);

  const getInitials = (user) => {
    if (!user) return "U";
    const name = user.user_metadata?.full_name || user.email || "U";
    const parts = name.split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  async function logout() {
    await supabase.auth.signOut();
    onLogout();
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 p-1 sm:p-1">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 top-0 z-50 
                      bg-gray-800 text-white rounded-2xl px-6 py-4 shadow-lg">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Finance Dashboard
        </h1>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-blue-400 
                       text-white font-bold flex items-center justify-center shadow-md 
                       hover:scale-105 transition-all"
          >
            {getInitials(user)}
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-gray-800 text-gray-200 rounded-xl shadow-lg py-2 z-50 animate-fadeIn border border-gray-700">
              <button
                onClick={logout}
                className="block w-full text-left px-4 py-2 hover:bg-gray-700 rounded-lg transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column → Dashboard + Transactions */}
        <div className="flex flex-col gap-6">
          {/* Dashboard Summary */}
          <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700 hover:shadow-xl transition-all">
            <Dashboard transactions={transactions} summaryOnly darkMode />
          </div>

          {/* Transactions */}
          <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700 hover:shadow-xl transition-all flex flex-col max-h-[600px] overflow-y-auto">
            <div className="px-6 pt-4 text-lg font-semibold text-gray-200 border-b border-gray-700">
              Transactions
            </div>
            <Transactions onData={setTransactions} darkMode />
          </div>
        </div>

        {/* Right Column → Goals */}
        <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700 hover:shadow-xl transition-all">
          <Goals darkMode />
        </div>
      </div>
    </div>
  );
}
