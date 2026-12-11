import { useState } from "react";
import client from "../../api/client.js";
import ExpenseFormModal from "../Progres/ExpenseFormModal.jsx";
import "./AddExpenses.scss";

const initialExpense = { title: "Expense 1", minValue: 100, maxValue: 500, currentAmount: 300, categoryId: null };
const buttonClass = "min-h-11 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

export default function AddExpenses({ userId, categories = [], onSaved }) {
  const [visible, setVisible] = useState(false);

  async function saveExpense(values) {
    await client.post(`/users/${userId}/expenses`, values);
    await onSaved?.();
  }

  return <div>
    <button className={buttonClass} type="button" disabled={!userId} aria-haspopup="dialog" aria-expanded={visible} onClick={() => setVisible(true)}>
      Добавить расход
    </button>
    <ExpenseFormModal isOpen={visible} onClose={() => setVisible(false)} onSave={saveExpense} initialData={initialExpense} title="Добавить расход" categories={categories} />
  </div>;
}
