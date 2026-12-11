import { useMemo, useState } from "react";
import ReactModal from "react-modal";
import client from "../api/client.js";
import useUser from "../Hooks/useUser.js";
import { formatDate, formatMoney, toLocalDateKey } from "../utils/expenseDates.js";

function NewTransactionModal({ expenses, userId, onClose, onSaved }) {
  const [expenseId, setExpenseId] = useState(expenses[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setStatus("");
    setSaving(true);
    try {
      await client.post(`/users/${userId}/transactions`, { expenseId, amount: Number(amount) });
      await onSaved();
      onClose();
    } catch (error) {
      setStatus(error.response?.data?.error ?? "Не удалось добавить расход.");
    } finally {
      setSaving(false);
    }
  }

  return <ReactModal isOpen onRequestClose={onClose} shouldCloseOnOverlayClick contentLabel="Добавить трату" className="expense-modal" overlayClassName="expense-modal-overlay">
    <h2 className="mb-5 text-xl font-semibold text-white" id="today-add-title">Добавить трату</h2>
    {expenses.length === 0 ? <p className="text-slate-300">Сначала создайте расходный бюджет на главной странице.</p> : <form className="grid gap-4" onSubmit={submit} aria-labelledby="today-add-title">
      <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="transaction-expense">Расход
        <select className="min-h-11 rounded-md border border-slate-600 bg-slate-950 px-3 text-white focus-visible:outline-2 focus-visible:outline-blue-500" id="transaction-expense" value={expenseId} onChange={(event) => setExpenseId(event.target.value)} required>
          {expenses.map((expense) => <option key={expense.id} value={expense.id}>{expense.title}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="transaction-amount">Сумма
        <input className="min-h-11 rounded-md border border-slate-600 bg-slate-950 px-3 text-white focus-visible:outline-2 focus-visible:outline-blue-500" id="transaction-amount" type="number" min="0.01" step="any" value={amount} onChange={(event) => setAmount(event.target.value)} required />
      </label>
      {status && <p className="text-sm text-red-300" role="alert">{status}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button className="min-h-11 rounded-lg border border-slate-600 px-4 font-semibold text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-50" type="button" onClick={onClose} disabled={saving}>Отмена</button>
        <button className="min-h-11 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-50" type="submit" disabled={saving || !expenseId}>{saving ? "Сохранение..." : "Добавить трату"}</button>
      </div>
    </form>}
  </ReactModal>;
}

export default function Today({ expenses = [], transactions = [], loading = false, error = "", onReload, categories = [], dailyBudget = 2000, currency = "RUB" }) {
  const user = useUser();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const today = new Date();
  const todayKey = toLocalDateKey(today);
  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const todayTransactions = transactions.filter((item) => toLocalDateKey(item.date) === todayKey).sort((a, b) => new Date(b.date) - new Date(a.date));
  const total = todayTransactions.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const budget = Number(dailyBudget) || 2000;
  const percent = budget > 0 ? Math.min(Math.max((total / budget) * 100, 0), 100) : 0;
  const progressColor = total >= budget ? "bg-red-500" : total >= budget * 0.75 ? "bg-amber-400" : "bg-emerald-500";

  return <div className="app-page min-w-0 flex-1 px-4 py-6 text-slate-100 sm:px-6 lg:px-8" aria-labelledby="today-heading">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div><p className="mb-1 text-sm font-medium text-blue-300">{formatDate(today)}</p><h1 className="text-3xl font-bold text-white" id="today-heading">Сегодня</h1><p className="mt-1 text-slate-400">{user?.name}</p></div>
      <button className="min-h-11 rounded-lg bg-blue-600 px-4 font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400" type="button" onClick={() => setIsModalOpen(true)}>Добавить расход</button>
    </header>

    <section className="mb-8 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" aria-label="Дневной бюджет">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div className="grid gap-1"><p className="text-sm text-slate-400">Потрачено сегодня</p><p className="text-3xl font-bold text-white">{formatMoney(total, currency)}</p></div><p className="pb-1 text-sm text-slate-400">из {formatMoney(budget, currency)}</p></div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-700" role="progressbar" aria-valuemin="0" aria-valuemax={budget} aria-valuenow={Math.max(total, 0)} aria-valuetext={`${formatMoney(total, currency)} из ${formatMoney(budget, currency)}`} aria-label="Использование дневного бюджета">
        <div className={`h-full rounded-full transition-[width] duration-300 ${progressColor}`} style={{ width: `${percent}%` }} />
      </div>
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-lg" aria-labelledby="today-transactions-heading">
      <div className="flex items-center justify-between gap-3 border-b border-slate-700 px-6 py-5"><h2 className="text-lg font-semibold text-white" id="today-transactions-heading">Операции за день</h2><span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{todayTransactions.length}</span></div>
      {error ? <p className="p-6 text-sm text-red-300" role="alert">{error}</p> : loading ? <p className="p-6 text-slate-400" role="status">Загрузка операций...</p> : todayTransactions.length === 0 ? <p className="p-10 text-center text-slate-400">На сегодня расходов нет</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-800/70 text-xs uppercase tracking-wide text-slate-400"><tr><th className="px-6 py-4 font-semibold">Время</th><th className="px-6 py-4 font-semibold">Название</th><th className="px-6 py-4 font-semibold">Категория</th><th className="px-6 py-4 text-right font-semibold">Сумма</th></tr></thead>
          <tbody className="divide-y divide-slate-800">{todayTransactions.map((transaction) => {
            const category = categoryById.get(transaction.categoryId);
            return <tr key={transaction.id} className="transition-colors hover:bg-slate-800/50"><td className="whitespace-nowrap px-6 py-5 text-slate-400">{new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(new Date(transaction.date))}</td><td className="px-6 py-5 font-medium text-slate-100">{transaction.title}</td><td className="px-6 py-5"><span className="inline-flex items-center gap-2 text-slate-300"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category?.color ?? "#6B7280" }} aria-hidden="true" />{category?.name ?? "Без категории"}</span></td><td className={`whitespace-nowrap px-6 py-5 text-right font-semibold ${Number(transaction.amount) < 0 ? "text-emerald-300" : "text-rose-300"}`}>{Number(transaction.amount) > 0 ? "−" : "+"}{formatMoney(Math.abs(Number(transaction.amount)), currency)}</td></tr>;
          })}</tbody>
        </table>
      </div>}
    </section>
    {isModalOpen && <NewTransactionModal expenses={expenses} userId={user?.id} onClose={() => setIsModalOpen(false)} onSaved={onReload} />}
  </div>;
}
