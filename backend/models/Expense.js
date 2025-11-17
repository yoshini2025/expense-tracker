import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ["Food", "Travel", "Shopping", "Bills", "Other"],
    required: true,
  },
  date: { type: Date, required: true },
  amount: { type: Number, required: true },
});

const Expense = mongoose.model("Expense", expenseSchema);
export default Expense;
