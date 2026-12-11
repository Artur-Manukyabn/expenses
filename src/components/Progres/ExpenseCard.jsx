import { useState } from "react";
import AddAmountModal from "./AddAmountModal.jsx";
import EditExpenseModal from "./EditExpenseModal.jsx";
import { formatMoney } from "../../utils/expenseDates.js";

const actionButtonClass = "inline-grid h-10 w-10 place-items-center rounded-lg border border-slate-700 text-slate-300 transition-colors hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400";

const categoryIcons = { utensils: "🍴", car: "🚗", home: "⌂", heart: "♥", tag: "◆" };

const ExpenseCard = ({ expense, userId, onUpdated, category = null, categories = [], currency = "RUB" }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const maxValue = Number(expense.maxValue) || 0;
  const currentAmount = Number(expense.currentAmount) || 0;
  const percent = maxValue > 0 ? Math.min((currentAmount / maxValue) * 100, 100) : 0;
  const displayedPercent = Math.round(percent);
  const categoryColor = category?.color ?? "#6B7280";

  return (
    <li className="expense-card min-w-0 rounded-2xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-600 hover:shadow-md">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-700 px-2 py-1 text-xs font-semibold text-slate-200">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor }} aria-hidden="true" />
            <span aria-hidden="true">{categoryIcons[category?.icon] ?? "◆"}</span>
            {category?.name ?? "Без категории"}
          </span>
          <h3 className="break-words text-lg font-semibold">{expense.title}</h3>
        </div>
        <div className="expense-progress" style={{ "--progress": `${percent}%`, "--progress-color": categoryColor }} role="img" aria-label={`Использовано ${displayedPercent}% бюджета`}>
          <span>{displayedPercent}<small>%</small></span>
        </div>
      </div>
      <p className="mb-3 text-2xl font-bold tracking-tight text-red-300">
        {formatMoney(currentAmount, currency)} <span className="text-sm font-medium text-slate-400">из {formatMoney(maxValue, currency)}</span>
      </p>
      <div className="mt-5 flex justify-end gap-3">
        <button className={actionButtonClass} type="button" aria-label={`Изменить расход ${expense.title}`} title="Изменить расход" onClick={() => setIsEditOpen(true)}>
          <i className="bi bi-pencil-square" aria-hidden="true" />
        </button>
        <button className={`${actionButtonClass} border-blue-700 bg-blue-600 text-white hover:bg-blue-500 hover:text-white`} type="button" aria-label={`Добавить сумму к расходу ${expense.title}`} title="Добавить сумму" onClick={() => setIsModalOpen(true)}>
          <i className="bi bi-plus-lg" aria-hidden="true" />
        </button>
      </div>
      {isEditOpen && <EditExpenseModal expense={expense} userId={userId} categories={categories} onClose={() => setIsEditOpen(false)} onSaved={onUpdated} />}
      {isModalOpen && (
        <AddAmountModal
          expense={expense}
          userId={userId}
          onClose={() => setIsModalOpen(false)}
          onSaved={onUpdated}
        />
      )}
    </li>
  );
};

export default ExpenseCard;
