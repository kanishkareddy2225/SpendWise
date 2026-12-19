
import express from "express";
import Expense from "../models/Expense.js";
import authenticateToken from "../middleware/authMiddleware.js";

const router = express.Router();

// Require login for every expense route
router.use(authenticateToken);

// GET: Fetch ONLY the logged-in user's expenses
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find({
      user: req.userId,
    }).sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch expenses",
      error: error.message,
    });
  }
});

// POST: Create expense for the logged-in user
router.post("/", async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    const expense = await Expense.create({
      title,
      amount,
      category,
      date,
      user: req.userId,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({
      message: "Failed to create expense",
      error: error.message,
    });
  }
});

// DELETE: Delete ONLY an expense belonging to this user
router.delete("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found or access denied",
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete expense",
      error: error.message,
    });
  }
});

export default router;
