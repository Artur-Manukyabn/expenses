import client from "../../api/client.js";
import ExpenseFormModal from "./ExpenseFormModal.jsx";

export default function EditExpenseModal({ expense, userId, categories = [], onClose, onSaved }) {
  async function saveExpense(values) {
    await client.put(`/users/${userId}/expenses/${expense.id}`, values);
    await onSaved?.();
  }

  return <ExpenseFormModal
    isOpen
    onClose={onClose}
    onSave={saveExpense}
    initialData={expense}
    title="Редактировать расход"
    categories={categories}
  />;
}
