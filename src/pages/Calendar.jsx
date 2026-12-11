import { useMemo, useState } from "react";
import { formatDate, formatMoney, toLocalDateKey } from "../utils/expenseDates.js";

const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export default function Calendar({ transactions = [], loading = false, error = "", dailyBudget = 2000, currency = "RUB", categories = [] }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(toLocalDateKey(new Date()));
  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const dailyTotals = useMemo(() => transactions.reduce((totals, transaction) => {
    const key = toLocalDateKey(transaction.date);
    totals.set(key, (totals.get(key) ?? 0) + Number(transaction.amount || 0));
    return totals;
  }, new Map()), [transactions]);

  const firstWeekday = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const days = Array.from({ length: cellCount }, (_, index) => {
    const dayNumber = index - firstWeekday + 1;
    return dayNumber > 0 && dayNumber <= daysInMonth ? new Date(month.getFullYear(), month.getMonth(), dayNumber) : null;
  });
  const monthLabel = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(month);
  const selectedTransactions = transactions.filter((transaction) => toLocalDateKey(transaction.date) === selectedDate).sort((a, b) => new Date(b.date) - new Date(a.date));
  const todayKey = toLocalDateKey(new Date());
  const budget = Number(dailyBudget) || 2000;

  function shiftMonth(amount) { setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1)); }
  function goToToday() {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(toLocalDateKey(now));
  }

  return <div className="app-page min-w-0 flex-1 px-4 py-6 text-slate-100 sm:px-6 lg:px-8" aria-labelledby="calendar-heading">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="mb-1 text-sm text-blue-300">Расходы по дням</p><h1 className="text-3xl font-bold text-white" id="calendar-heading">Календарь</h1></div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="min-h-11 rounded-lg border border-slate-700 px-3 text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" aria-label="Предыдущий месяц" onClick={() => shiftMonth(-1)}>‹</button>
        <h2 className="min-w-36 text-center text-base font-semibold capitalize text-white" aria-live="polite">{monthLabel}</h2>
        <button className="min-h-11 rounded-lg border border-slate-700 px-3 text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" aria-label="Следующий месяц" onClick={() => shiftMonth(1)}>›</button>
        <button className="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" onClick={goToToday}>Сегодня</button>
      </div>
    </header>

    <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-lg sm:p-6" aria-label={`Календарь расходов за ${monthLabel}`}>
      <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2" aria-hidden="true">{weekdays.map((day) => <div className="py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-400 sm:text-sm" key={day}>{day}</div>)}</div>
      {error ? <p className="p-6 text-center text-red-300" role="alert">{error}</p> : loading ? <p className="p-6 text-center text-slate-400" role="status">Загрузка расходов...</p> : <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((date, index) => {
          if (!date) return <div className="min-h-16 rounded-lg sm:min-h-24" key={`empty-${index}`} aria-hidden="true" />;
          const key = toLocalDateKey(date);
          const sum = dailyTotals.get(key) ?? 0;
          const isSelected = selectedDate === key;
          const isToday = key === todayKey;
          const isOverBudget = sum >= budget;
          const isNearBudget = sum >= budget * 0.75;
          return <button className={`flex min-h-16 min-w-0 flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 sm:min-h-24 sm:p-4 ${isSelected ? "border-blue-400 bg-blue-500/15" : "border-slate-800 bg-slate-950/50 hover:border-slate-600 hover:bg-slate-800/70"}`} key={key} type="button" aria-pressed={isSelected} aria-label={`${formatDate(date, { day: "numeric", month: "long" })}${sum ? `, ${formatMoney(sum, currency)} расходов` : ", без расходов"}`} onClick={() => setSelectedDate(key)}>
            <span className={`grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${isToday ? "bg-blue-600 text-white" : "text-slate-200"}`}>{date.getDate()}</span>
            {sum !== 0 && <span className={`max-w-full truncate text-[10px] font-semibold sm:text-xs ${isOverBudget ? "text-red-300" : isNearBudget ? "text-amber-300" : "text-emerald-300"}`}>{formatMoney(sum, currency)}</span>}
          </button>;
        })}
      </div>}
    </section>

    <section className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" aria-labelledby="calendar-day-heading" aria-live="polite">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold text-white" id="calendar-day-heading">{formatDate(`${selectedDate}T12:00:00`)}</h2><span className="font-semibold text-slate-300">{formatMoney(selectedTransactions.reduce((sum, item) => sum + Number(item.amount || 0), 0), currency)}</span></div>
      {selectedTransactions.length === 0 ? <p className="text-sm text-slate-400">В этот день расходов нет.</p> : <ul className="divide-y divide-slate-800">{selectedTransactions.map((item) => {
        const category = categoryById.get(item.categoryId);
        return <li className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0" key={item.id}>
          <div className="flex min-w-0 items-center gap-3"><span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: category?.color ?? "#6B7280" }} aria-hidden="true" /><div className="min-w-0"><p className="truncate font-medium text-slate-100">{item.title}</p><p className="text-sm text-slate-400">{category?.name ?? "Без категории"} · {new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(new Date(item.date))}</p></div></div>
          <span className={`font-semibold ${Number(item.amount) < 0 ? "text-emerald-300" : "text-rose-300"}`}>{Number(item.amount) > 0 ? "−" : "+"}{formatMoney(Math.abs(Number(item.amount)), currency)}</span>
        </li>;
      })}</ul>}
    </section>
  </div>;
}
