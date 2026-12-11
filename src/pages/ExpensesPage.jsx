import { Navigate } from "react-router-dom";
import useUser from "../Hooks/useUser.js";
import ExpenseList from "../components/Progres/ExpenseList.jsx";
import { formatMoney } from "../utils/expenseDates.js";

export default function ExpensesPage({ expenses = [], loading = false, error = "", onReload, categories = [], selectedCategoryId = null, onResetCategory, monthlyBudget, currency = "RUB" }) {
  const user = useUser();

  const visibleExpenses = selectedCategoryId === null ? expenses : expenses.filter((expense) => selectedCategoryId === "uncategorized" ? expense.categoryId == null : expense.categoryId === selectedCategoryId);
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
  const heading = selectedCategory?.name ?? (selectedCategoryId === "uncategorized" ? "Без категории" : null);
  const monthlySpent = visibleExpenses.reduce((total, expense) => total + (Number(expense.currentAmount) || 0), 0);
  const monthlyLimit = Number(monthlyBudget) || visibleExpenses.reduce((total, expense) => total + (Number(expense.maxValue) || 0), 0);
  const monthlyPercent = monthlyLimit > 0 ? Math.min(Math.round((monthlySpent / monthlyLimit) * 100), 100) : 0;

  if (!user) return <Navigate to="/login" replace />;
  return <div className="Expenses_List app-page mx-auto my-8 flex w-full max-w-6xl px-4">
    {!loading && !error && expenses.length > 0 && <section className="mb-6 flex flex-col items-center gap-5 rounded-2xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-sm sm:flex-row" aria-label="Общая статистика расходов за месяц">
      <div className="expense-progress expense-progress-large" style={{ "--progress": `${monthlyPercent}%`, "--progress-color": "#f26b32" }} role="img" aria-label={`Использовано ${monthlyPercent}% месячного бюджета`}>
        <span>{monthlyPercent}<small>%</small></span>
      </div>
      <div className="text-center sm:text-left">
        <h2 className="text-base font-semibold">Расходы за месяц</h2>
        <p className="mt-1 text-2xl font-bold text-red-300">{formatMoney(monthlySpent, currency)}</p>
        <p className="mt-1 text-sm text-slate-400">из {formatMoney(monthlyLimit, currency)} запланированных</p>
      </div>
    </section>}
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-semibold text-white">{heading ? `Расходы: ${heading}` : "Расходы"}</h1><p className="text-slate-300">{user.name}</p></div>
      {heading && <button className="text-sm text-blue-300 underline focus-visible:outline-2 focus-visible:outline-blue-400" type="button" onClick={onResetCategory}>Сбросить фильтр</button>}
    </header>
    {error ? <p className="text-sm text-red-300" role="alert">{error}</p> : loading ? <p className="text-slate-300" role="status">Загрузка расходов...</p> : <ExpenseList expenses={visibleExpenses} userId={user.id} onUpdated={onReload} categories={categories} currency={currency} />}
  </div>;
}
