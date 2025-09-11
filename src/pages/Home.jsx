import { useState, useEffect } from "react";
import { supabase } from "../SuperbaseClient";
import Transactions from "../components/Transactions";
import Dashboard from "../components/Dashboard";
import Goals from "../components/Goals";

export default function Home({ user, onLogout }) {
  const [showMenu, setShowMenu] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".user-menu")) setShowMenu(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Get user initials for avatar
  const getInitials = () => {
    const u = user || { user_metadata: {}, email: "U" };
    const name = u.user_metadata.full_name || u.email;
    const parts = name.split(" ");
    return parts.length === 1
      ? parts[0][0].toUpperCase()
      : (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 p-1 sm:p-1">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 top-0 z-50 bg-gray-800 text-white rounded-2xl px-6 py-4 shadow-lg">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Finance Dashboard
        </h1>

        {/* User Profile */}
        <div className="relative user-menu">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-blue-400 text-white font-bold flex items-center justify-center shadow-md hover:scale-105 transition-all"
          >
            {getInitials()}
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-gray-800 text-gray-200 rounded-xl shadow-lg py-2 z-50 animate-fadeIn border border-gray-700">
              <button
                onClick={onLogout}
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
            <Dashboard user={user} />
          </div>

          {/* Transactions */}
          <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700 hover:shadow-xl transition-all flex flex-col max-h-[600px] overflow-y-auto">
            <div className="px-6 pt-4 text-lg font-semibold text-gray-200 border-b border-gray-700">
              Transactions
            </div>
           <Transactions user={user} darkMode onData={(data) => console.log("Transactions:", data)} />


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
