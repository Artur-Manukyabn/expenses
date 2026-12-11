import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { formatMoney } from "../utils/expenseDates.js";
import "./Statistics.css";

function monthKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; }

export default function Statistics({ transactions = [], loading = false, error = "", categories = [], currency = "RUB" }) {
  const [period, setPeriod] = useState("month");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const shouldReduceMotion = useReducedMotion();
  const now = new Date();
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const periodTransactions = transactions.filter((item) => {
    const date = new Date(item.date);
    const inPeriod = period === "year"
      ? date.getFullYear() === now.getFullYear()
      : period === "week"
        ? date >= startOfWeek && date <= now
        : date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    return inPeriod && (!selectedCategoryId || item.categoryId === selectedCategoryId);
  });
  const categoryTotals = periodTransactions.reduce((totals, item) => {
    const id = item.categoryId ?? "uncategorized";
    totals.set(id, (totals.get(id) ?? 0) + Number(item.amount || 0));
    return totals;
  }, new Map());
  const pieEntries = [...categoryTotals.entries()]
    .map(([id, amount]) => ({ id, amount, name: id === "uncategorized" ? "Без категории" : categoryById.get(id)?.name ?? "Без категории", color: id === "uncategorized" ? "#6B7280" : categoryById.get(id)?.color ?? "#6B7280" }))
    .filter((item) => item.amount > 0);
  const pieTotal = pieEntries.reduce((sum, item) => sum + item.amount, 0);
  let degree = 0;
  const pieStops = pieEntries.map((item) => {
    const start = degree;
    degree += pieTotal > 0 ? (item.amount / pieTotal) * 360 : 0;
    return `${item.color} ${start}deg ${degree}deg`;
  });
  const pieBackground = pieStops.length ? `conic-gradient(${pieStops.join(", ")})` : "#334155";

  const months = Array.from({ length: 6 }, (_, index) => new Date(now.getFullYear(), now.getMonth() - 5 + index, 1));
  const monthBars = months.map((date) => {
    const key = monthKey(date);
    const amount = transactions.reduce((sum, item) => {
      const itemDate = new Date(item.date);
      return sum + (monthKey(itemDate) === key && (!selectedCategoryId || item.categoryId === selectedCategoryId) ? Number(item.amount || 0) : 0);
    }, 0);
    return { date, key, amount };
  });
  const maxBar = Math.max(1, ...monthBars.map((item) => item.amount));
  const chartKey = `${period}:${selectedCategoryId || "all"}`;
  const periodOptions = [{ id: "week", label: "Неделя" }, { id: "month", label: "Месяц" }, { id: "year", label: "Год" }];

  return <div className="app-page min-w-0 flex-1 px-4 py-6 text-slate-100 sm:px-6 lg:px-8" aria-labelledby="statistics-heading">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-1 text-sm text-blue-300">Обзор операций</p><h1 className="text-3xl font-bold text-white" id="statistics-heading">Статистика</h1></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <fieldset className="grid min-w-0 gap-1 border-0 p-0">
          <legend className="mb-1 text-xs font-medium text-slate-400">Период</legend>
          <div className="statistics-period" role="group" aria-label="Период статистики">
            {periodOptions.map((option) => <button className={`statistics-period-button ${period === option.id ? "is-active" : ""}`} key={option.id} type="button" aria-pressed={period === option.id} onClick={() => setPeriod(option.id)}>
              {period === option.id && <motion.span className="statistics-period-indicator" layoutId="statistics-active-period" transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }} aria-hidden="true" />}
              <span className="relative z-10">{option.label}</span>
            </button>)}
          </div>
        </fieldset>
        <label className="grid gap-1 text-xs font-medium text-slate-400" htmlFor="statistics-category">Категория
          <select className="min-h-11 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-blue-400" id="statistics-category" value={selectedCategoryId} onChange={(event) => setSelectedCategoryId(event.target.value)}><option value="">Все категории</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select>
        </label>
      </div>
    </header>

    {error ? <p className="rounded-xl border border-red-900 bg-red-950/50 p-4 text-red-200" role="alert">{error}</p> : loading ? <p className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-400" role="status">Загрузка статистики...</p> : <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" aria-labelledby="category-chart-heading">
        <div className="mb-6"><h2 className="text-lg font-semibold text-white" id="category-chart-heading">Расходы по категориям</h2><p className="mt-2 text-sm text-slate-400">{period === "year" ? "С начала года" : period === "week" ? "За текущую неделю" : "За текущий месяц"}</p></div>
        {pieEntries.length === 0 ? <p className="rounded-xl bg-slate-950 p-6 text-center text-sm text-slate-400">За выбранный период операций нет.</p> : <>
          <div className="statistics-wheel-stage mx-auto mb-6" aria-label={`Распределение расходов, всего ${formatMoney(pieTotal, currency)}`}>
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                className="statistics-wheel"
                key={`wheel:${chartKey}`}
                role="img"
                aria-label={`Распределение расходов, всего ${formatMoney(pieTotal, currency)}`}
                style={{ background: pieBackground }}
                initial={shouldReduceMotion ? false : { rotate: 180, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { scale: 0.5, opacity: 0, filter: "blur(10px)" }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.8, ease: "easeInOut" }}
              >
                <motion.div
                  className="grid h-32 w-32 place-content-center rounded-full bg-slate-900 text-center"
                  initial={shouldReduceMotion ? false : { rotate: -180 }}
                  animate={{ rotate: 0 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.8, ease: "easeInOut" }}
                ><span className="text-xs text-slate-400">Итого</span><strong className="mt-1 text-sm text-white">{formatMoney(pieTotal, currency)}</strong></motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2" aria-label="Легенда расходов по категориям">
            <AnimatePresence initial={false}>
              {pieEntries.map((item) => <motion.li
                className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-slate-950/70 px-3 py-2"
                key={item.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.85, y: -4, filter: "blur(4px)" }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
              ><span className="flex min-w-0 items-center gap-2 truncate text-sm text-slate-300"><i className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />{item.name}</span><span className="shrink-0 text-sm font-semibold text-white">{formatMoney(item.amount, currency)}</span></motion.li>)}
            </AnimatePresence>
          </ul>
        </>}
      </section>

      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" aria-labelledby="monthly-chart-heading">
        <div className="mb-6"><h2 className="text-lg font-semibold text-white" id="monthly-chart-heading">Динамика расходов</h2><p className="mt-2 text-sm text-slate-400">Последние 6 месяцев{selectedCategoryId ? ` · ${categoryById.get(selectedCategoryId)?.name ?? "Категория"}` : ""}</p></div>
        <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`bars:${chartKey}`}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4, transition: { duration: 0.12, ease: "easeOut" } }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: "easeOut" }}
        >
        {monthBars.every((item) => item.amount === 0) ? <p className="rounded-xl bg-slate-950 p-6 text-center text-sm text-slate-400">За последние 6 месяцев операций нет.</p> : <div className="grid h-64 grid-cols-6 items-end gap-2 border-b border-slate-700 px-1 pt-4 sm:gap-4" role="img" aria-label="Столбчатая диаграмма расходов за последние шесть месяцев">
          {monthBars.map((item) => <div className="flex h-full min-w-0 flex-col items-center justify-end gap-2" key={item.key}>
            <span className="max-w-full truncate text-center text-[10px] text-slate-400 sm:text-xs">{item.amount ? formatMoney(item.amount, currency) : ""}</span>
            <div className={`w-full max-w-12 rounded-t-md transition-[height] duration-300 ${item.key === monthKey(now) ? "bg-blue-500" : "bg-indigo-400/70"}`} style={{ height: `${Math.max(item.amount > 0 ? 4 : 0, (item.amount / maxBar) * 68)}%` }} title={`${item.date.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}: ${formatMoney(item.amount, currency)}`} />
            <span className="text-center text-[10px] text-slate-400 sm:text-xs">{new Intl.DateTimeFormat("ru-RU", { month: "short" }).format(item.date)}</span>
          </div>)}
        </div>}
        </motion.div>
        </AnimatePresence>
      </section>
    </div>}
  </div>;
}
