import Expense from "../models/Expense.js";
import Trip from "../models/Trip.js";

export const getExpenses = async (req, res) => {
  try {
    const { tripId } = req.query;
    const filter = { user: req.user._id };
    if (tripId) filter.trip = tripId;

    const expenses = await Expense.find(filter).populate("trip", "title destination budget").sort({ date: -1 });

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryBreakdown = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});

    res.json({
      expenses,
      totalSpent,
      categoryBreakdown,
    });
  } catch (error) {
    console.error("Get expenses error:", error);
    res.status(500).json({ message: "Failed to fetch expenses" });
  }
};

export const createExpense = async (req, res) => {
  try {
    const { tripId, amount, category, description, date, paymentMethod } = req.body;

    if (!amount || !description) {
      return res.status(400).json({ message: "Amount and description are required" });
    }

    // Default to user's first trip if tripId not supplied
    let targetTripId = tripId;
    if (!targetTripId) {
      const firstTrip = await Trip.findOne({ user: req.user._id });
      if (firstTrip) targetTripId = firstTrip._id;
    }

    const expense = await Expense.create({
      user: req.user._id,
      trip: targetTripId,
      amount: Number(amount),
      category: category || "Food",
      description,
      date: date ? new Date(date) : new Date(),
      paymentMethod: paymentMethod || "Card",
    });

    res.status(201).json({ message: "Expense logged successfully", expense });
  } catch (error) {
    console.error("Create expense error:", error);
    res.status(500).json({ message: "Failed to create expense" });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }
    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Delete expense error:", error);
    res.status(500).json({ message: "Failed to delete expense" });
  }
};
