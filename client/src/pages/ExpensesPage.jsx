import { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  PieChart,
  CheckCircle,
  Tag,
} from "lucide-react";
import API from "../services/api";

function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [formData, setFormData] = useState({
    tripId: "",
    amount: "",
    category: "Food",
    description: "",
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "Card",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [expRes, tripsRes] = await Promise.all([
        API.get("/expenses"),
        API.get("/trips"),
      ]);
      setExpenses(expRes.data.expenses || []);
      setTrips(tripsRes.data.trips || []);
      if (tripsRes.data.trips?.length > 0 && !formData.tripId) {
        setFormData((prev) => ({ ...prev, tripId: tripsRes.data.trips[0]._id }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const totalBudgetPlanned = trips.reduce((sum, t) => sum + (t.budget || 0), 0) || 50000;
  const remainingBudget = Math.max(0, totalBudgetPlanned - totalSpent);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;

    try {
      await API.post("/expenses", formData);
      setToast("Expense logged successfully!");
      setModalOpen(false);
      setFormData({
        ...formData,
        amount: "",
        description: "",
      });
      setTimeout(() => setToast(""), 3000);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to log expense");
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm("Delete this expense receipt?")) return;
    try {
      await API.delete(`/expenses/${id}`);
      setExpenses(expenses.filter((e) => e._id !== id));
      setToast("Expense deleted.");
      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-[#777]">Loading expenses...</div>;
  }

  return (
    <div className="space-y-8 pb-16">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
            Expense Tracker
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
            Log actual trip expenditures, track receipts, and compare against planned budget
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-[48px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium flex items-center gap-2 hover:bg-[#f44d33] transition self-start sm:self-auto shadow-xs"
        >
          <Plus size={18} />
          <span>Add Expense</span>
        </button>
      </div>

      {toast && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[14px] font-medium rounded-2xl flex items-center gap-2">
          <CheckCircle size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* SUMMARY STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs space-y-1 transition-colors">
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Total Planned Budget</span>
          <h2 className="text-[30px] font-bold text-[#202020] dark:text-white">
            ₹{totalBudgetPlanned.toLocaleString()}
          </h2>
          <span className="text-[12px] text-[#888] dark:text-[#64748b]">Across active trips</span>
        </div>

        <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs space-y-1 transition-colors">
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Actual Spending to Date</span>
          <h2 className="text-[30px] font-bold text-[#ff573d]">
            ₹{totalSpent.toLocaleString()}
          </h2>
          <span className="text-[12px] text-[#888] dark:text-[#64748b]">
            {Math.round((totalSpent / totalBudgetPlanned) * 100) || 0}% of budget spent
          </span>
        </div>

        <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs space-y-1 transition-colors">
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Remaining Balance</span>
          <h2 className="text-[30px] font-bold text-emerald-600 dark:text-emerald-400">
            ₹{remainingBudget.toLocaleString()}
          </h2>
          <span className="text-[12px] text-[#888] dark:text-[#64748b]">Safe surplus remaining</span>
        </div>
      </div>

      {/* EXPENSE RECORDS TABLE */}
      <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] overflow-hidden shadow-xs transition-colors">
        <div className="p-6 border-b border-[#eaeaea] dark:border-[#222731] flex items-center justify-between">
          <h3 className="text-[17px] font-bold text-[#202020] dark:text-white">
            Recent Expense Transactions ({expenses.length})
          </h3>
        </div>

        {expenses.length === 0 ? (
          <div className="p-12 text-center text-[#777] dark:text-[#94a3b8] space-y-3">
            <p>No expenses logged yet.</p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="h-[42px] px-6 rounded-full bg-[#ff573d] text-white text-[13px] font-medium hover:bg-[#f44d33] transition"
            >
              Log First Expense
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#eee] dark:border-[#222731] text-[12px] font-bold uppercase tracking-wider text-[#888] dark:text-[#94a3b8] bg-[#fafafa] dark:bg-[#1a1e26]">
                  <th className="py-3.5 px-6">Description</th>
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Trip</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Amount</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee] dark:divide-[#222731] text-[14px]">
                {expenses.map((exp) => (
                  <tr key={exp._id} className="hover:bg-[#fafafa] dark:hover:bg-[#1a1e26] transition">
                    <td className="py-4 px-6 font-semibold text-[#202020] dark:text-white">
                      {exp.description}
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#555] dark:text-[#cbd5e1]">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-[#666] dark:text-[#94a3b8]">
                      {exp.trip?.destination || "Global"}
                    </td>
                    <td className="py-4 px-6 text-[#777] dark:text-[#94a3b8]">
                      {new Date(exp.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="py-4 px-6 font-bold text-[#202020] dark:text-white">
                      ₹{exp.amount.toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="p-1.5 text-[#999] dark:text-[#64748b] hover:text-red-500 dark:hover:text-red-400 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD EXPENSE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#14171d] rounded-[28px] max-w-[480px] w-full p-6 md:p-8 space-y-6 shadow-2xl border border-transparent dark:border-[#222731]">
            <h3 className="text-[20px] font-bold text-[#202020] dark:text-white">
              Log New Trip Expense
            </h3>

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div>
                <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">Trip</label>
                <select
                  value={formData.tripId}
                  onChange={(e) => setFormData({ ...formData, tripId: e.target.value })}
                  className="w-full h-[46px] px-3 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
                >
                  {trips.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.destination} ({t.title})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">Amount (INR)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="e.g. 1500"
                  className="w-full h-[46px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
                />
              </div>

              <div>
                <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">Description</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. Traditional dinner at Le Marais"
                  className="w-full h-[46px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full h-[46px] px-3 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
                  >
                    <option value="Accommodation">Accommodation</option>
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Activities">Activities</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full h-[46px] px-3 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-[44px] px-5 rounded-full border border-[#ddd] dark:border-[#282f3a] text-[#555] dark:text-[#cbd5e1] hover:bg-[#fafafa] dark:hover:bg-[#1e232c] text-[14px] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[44px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium hover:bg-[#f44d33]"
                >
                  Save Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExpensesPage;
