import { useEffect, useState, useMemo } from "react";
import { supabase } from "../SuperbaseClient";
import OverviewSection from "./OverviewSection";
import StockGraph from "./StockGraph";

export default function Dashboard({ user }) {
  const [summary, setSummary] = useState([]);
  const [periodType, setPeriodType] = useState("monthly");
  const [loading, setLoading] = useState(true);
  

useEffect(() => {
  if (!user) return;

  const fetchSummary = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("get_summary", {
      u_id: user.id,
      p_type: periodType,
    });
    if (error) console.error("Error fetching summary:", error);
    else setSummary(data || []);
    setLoading(false);
  };

  fetchSummary(); // initial fetch

  // Subscribe to changes in transactions table
  const channel = supabase
    .channel(`transactions-changes-${user.id}`)
    .on(
      "postgres_changes",
      {
        event: "*", // listen to INSERT, UPDATE, DELETE
        schema: "public",
        table: "transactions",
        filter: `user_id=eq.${user.id}`,
      },
      (payload) => {
        console.log("Transaction change detected:", payload);
        fetchSummary(); // reload graph
      }
    )
    .subscribe();

  return () => {
    // Unsubscribe properly
    supabase.removeChannel(channel);
  };
}, [user, periodType]);


  const { mappedData, totalIncome, totalExpense, balance } = useMemo(() => {
    const mapped = summary.map((item) => ({
      period: item.period,
      income: Number(item.income),
      expense: Number(item.expense),
      balance: Number(item.balance),
    }));

    const income = mapped.reduce((sum, m) => sum + m.income, 0);
    const expense = mapped.reduce((sum, m) => sum + m.expense, 0);

    return {
      mappedData: mapped,
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
    };
  }, [summary]);

  return (
    <div className="bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col gap-8">
      {/* Overview Section */}
      <OverviewSection
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        balance={balance}
      />

      {/* Period Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-100">Trends</h2>
        <select
          value={periodType}
          onChange={(e) => setPeriodType(e.target.value)}
          className="bg-gray-700 text-gray-200 rounded-lg p-2"
        >
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      {/* Stock Graph / Loading / Empty */}
      {loading ? (
        <p className="text-gray-400 text-center">Loading...</p>
      ) : mappedData.length === 0 ? (
        <p className="text-gray-400 text-center">No data available</p>
      ) : (
        <StockGraph data={mappedData} />
      )}
    </div>
  );
}
