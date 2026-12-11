import { useEffect, useState } from "react";
import client from "../../api/client.js";
import "./Projects.scss";

const iconLabels = { utensils: "🍴", car: "🚗", home: "⌂", heart: "♥", tag: "◆" };
const emptyForm = { name: "", color: "#6B7280", icon: "tag" };

export default function Categories({ userId, categories, loading, selectedCategoryId, onSelect, onCreate, onUpdate, onDelete }) {
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return setExpenses([]);
    client.get(`/users/${userId}/expenses`).then(({ data }) => setExpenses(data)).catch(() => setExpenses([]));
  }, [userId, categories]);

  const uncategorizedCount = expenses.reduce((count, expense) => count + (expense.categoryId == null ? 1 : 0), 0);
  const totalCount = expenses.length;

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const startEdit = (event, category) => {
    event.stopPropagation();
    setEditingId(category.id);
    setForm({ name: category.name, color: category.color, icon: category.icon });
    setError("");
    setShowForm(true);
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      if (editingId) await onUpdate(editingId, form);
      else await onCreate(form);
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? "Не удалось сохранить категорию.");
    }
  }

  async function handleDelete(event, category) {
    event.stopPropagation();
    try {
      await onDelete(category.id);
      if (selectedCategoryId === category.id) onSelect(null);
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? "Не удалось удалить категорию.");
    }
  }

  const categoryCount = (categoryId) => expenses.reduce((count, expense) => count + (expense.categoryId === categoryId ? 1 : 0), 0);

  return (
    <section className="Categories" aria-labelledby="categories-heading">
      <div className="mb-3 flex items-center justify-between gap-2 pr-4">
        <h2 className="text-base font-semibold text-slate-200" id="categories-heading">Категории</h2>
        <button className="rounded-md px-2 py-1 text-sm font-medium text-blue-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-50" type="button" onClick={startCreate} disabled={!userId}>
          + Добавить
        </button>
      </div>
      {showForm && (
        <form className="mb-4 mr-4 grid gap-2 rounded-lg border border-slate-700 bg-slate-900 p-3" onSubmit={handleSubmit}>
          <label className="grid gap-1 text-xs text-slate-300" htmlFor="category-name">Название
            <input id="category-name" className="min-h-10 rounded border border-slate-600 bg-slate-950 px-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-blue-400" value={form.name} maxLength="40" required onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="grid grid-cols-[1fr_auto] items-center gap-2 text-xs text-slate-300" htmlFor="category-color">Цвет
            <input id="category-color" className="h-9 w-12 cursor-pointer rounded border border-slate-600 bg-slate-950" type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} />
          </label>
          <label className="grid gap-1 text-xs text-slate-300" htmlFor="category-icon">Иконка
            <select id="category-icon" className="min-h-10 rounded border border-slate-600 bg-slate-950 px-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-blue-400" value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })}>
              {Object.keys(iconLabels).map((icon) => <option key={icon} value={icon}>{iconLabels[icon]} {icon}</option>)}
            </select>
          </label>
          {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
          <div className="flex gap-2">
            <button className="min-h-10 rounded bg-blue-600 px-3 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-blue-300" type="submit">Сохранить</button>
            <button className="min-h-10 rounded border border-slate-600 px-3 text-sm text-slate-200 focus-visible:outline-2 focus-visible:outline-blue-300" type="button" onClick={() => setShowForm(false)}>Отмена</button>
          </div>
        </form>
      )}
      {error && !showForm && <p className="mb-2 mr-4 text-sm text-red-300" role="alert">{error}</p>}
      {loading ? <p className="text-sm text-slate-400" role="status">Загрузка категорий...</p> : (
        <ul className="mr-3 grid gap-1" aria-label="Фильтр расходов по категории">
          <li><button className={`category-filter ${selectedCategoryId === null ? "is-active" : ""}`} type="button" aria-pressed={selectedCategoryId === null} onClick={() => onSelect(null)}><span>Все категории</span><span>{totalCount}</span></button></li>
          {categories.map((category) => <li key={category.id}>
            <div className={`category-filter ${selectedCategoryId === category.id ? "is-active" : ""}`}>
              <button className="flex min-h-10 min-w-0 flex-1 items-center gap-2 text-left text-sm text-slate-200 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" aria-pressed={selectedCategoryId === category.id} onClick={() => onSelect(category.id)}>
                <span className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs text-white" style={{ backgroundColor: category.color }} aria-hidden="true">{iconLabels[category.icon] ?? "◆"}</span>
                <span className="truncate">{category.name}</span>
              </button>
              <span className="text-xs text-slate-400">{categoryCount(category.id)}</span>
              <button className="category-action" type="button" aria-label={`Изменить категорию ${category.name}`} onClick={(event) => startEdit(event, category)}>✎</button>
              <button className="category-action text-red-300" type="button" aria-label={`Удалить категорию ${category.name}`} onClick={(event) => handleDelete(event, category)}>×</button>
            </div>
          </li>)}
          <li><button className={`category-filter ${selectedCategoryId === "uncategorized" ? "is-active" : ""}`} type="button" aria-pressed={selectedCategoryId === "uncategorized"} onClick={() => onSelect("uncategorized")}><span>Без категории</span><span>{uncategorizedCount}</span></button></li>
        </ul>
      )}
    </section>
  );
}
