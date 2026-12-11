import { useEffect, useState } from "react";
import { formatMoney } from "../utils/expenseDates.js";

const formInput = "min-h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500";

export default function Settings({ user, expenses = [], categories = [], onUpdateProfile, onUpdateCategory, onDeleteCategory, theme = "dark", onThemeChange }) {
  const [form, setForm] = useState({ name: "", currency: "RUB", monthlyBudget: 60000, dailyBudget: 2000, ProfileIMG: "" });
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [categoryEdit, setCategoryEdit] = useState(null);
  const [categoryError, setCategoryError] = useState("");

  useEffect(() => {
    setForm({
      name: user?.name ?? "",
      currency: user?.currency ?? "RUB",
      monthlyBudget: user?.monthlyBudget ?? 60000,
      dailyBudget: user?.dailyBudget ?? 2000,
      ProfileIMG: user?.ProfileIMG ?? "",
    });
  }, [user]);

  function setField(key, value) { setForm((current) => ({ ...current, [key]: value })); }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setProfileMessage("");
    try {
      await onUpdateProfile({ ...form, monthlyBudget: Number(form.monthlyBudget), dailyBudget: Number(form.dailyBudget) });
      setProfileMessage("Настройки сохранены.");
    } catch (error) {
      setProfileMessage(error.response?.data?.error ?? "Не удалось сохранить настройки.");
    } finally {
      setSaving(false);
    }
  }

  function selectAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) {
      setProfileMessage("Выберите изображение размером до 3 МБ.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setField("ProfileIMG", reader.result);
    reader.readAsDataURL(file);
  }

  async function saveCategory(event) {
    event.preventDefault();
    try {
      await onUpdateCategory(categoryEdit.id, { name: categoryEdit.name });
      setCategoryEdit(null);
      setCategoryError("");
    } catch (error) {
      setCategoryError(error.response?.data?.error ?? "Не удалось переименовать категорию.");
    }
  }

  async function deleteCategory(categoryId) {
    setCategoryError("");
    try { await onDeleteCategory(categoryId); }
    catch (error) { setCategoryError(error.response?.data?.error ?? "Не удалось удалить категорию."); }
  }

  function exportExpenses() {
    const blob = new Blob([JSON.stringify(expenses, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expenses-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return <div className="app-page min-w-0 flex-1 px-4 py-6 text-slate-100 sm:px-6 lg:px-8" aria-labelledby="settings-heading">
    <header className="mb-6"><p className="mb-1 text-sm text-blue-300">Аккаунт и приложение</p><h1 className="text-3xl font-bold text-white" id="settings-heading">Настройки</h1></header>
    <div className="grid max-w-4xl gap-5">
      <form className="grid gap-6 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" onSubmit={saveProfile}>
        <section aria-labelledby="settings-profile-heading">
          <h2 className="mb-4 text-lg font-semibold text-white" id="settings-profile-heading">Профиль и бюджет</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="settings-name">Имя<input className={formInput} id="settings-name" value={form.name} required onChange={(event) => setField("name", event.target.value)} /></label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="settings-currency">Валюта<select className={formInput} id="settings-currency" value={form.currency} onChange={(event) => setField("currency", event.target.value)}><option value="RUB">RUB · ₽</option><option value="USD">USD · $</option><option value="EUR">EUR · €</option></select></label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="settings-monthly">Месячный лимит<input className={formInput} id="settings-monthly" type="number" min="0" step="any" value={form.monthlyBudget} onChange={(event) => setField("monthlyBudget", event.target.value)} /></label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="settings-daily">Дневной лимит<input className={formInput} id="settings-daily" type="number" min="0" step="any" value={form.dailyBudget} onChange={(event) => setField("dailyBudget", event.target.value)} /></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <label className="grid gap-1.5 text-sm font-medium text-slate-300" htmlFor="settings-avatar">Аватар<input className="max-w-full text-sm text-slate-300 file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-slate-700 file:px-3 file:text-slate-100 hover:file:bg-slate-600" id="settings-avatar" type="file" accept="image/*" onChange={selectAvatar} /></label>
            {form.ProfileIMG && <img className="h-14 w-14 rounded-full border border-slate-600 object-cover" src={form.ProfileIMG} alt="Предпросмотр аватара" />}
          </div>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 pt-4">
          <p className="text-sm text-slate-400" role="status" aria-live="polite">{profileMessage}</p>
          <button className="min-h-11 rounded-lg bg-blue-600 px-4 font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={saving}>{saving ? "Сохранение..." : "Сохранить изменения"}</button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" aria-labelledby="settings-categories-heading">
        <h2 className="mb-4 text-lg font-semibold text-white" id="settings-categories-heading">Категории</h2>
        {categoryError && <p className="mb-3 text-sm text-red-300" role="alert">{categoryError}</p>}
        {categories.length === 0 ? <p className="text-sm text-slate-400">Категорий пока нет.</p> : <ul className="divide-y divide-slate-800">{categories.map((category) => <li className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0" key={category.id}>
          {categoryEdit?.id === category.id ? <form className="flex min-w-0 flex-1 flex-wrap gap-2" onSubmit={saveCategory}>
            <label className="sr-only" htmlFor={`rename-category-${category.id}`}>Название категории</label><input className={`${formInput} min-w-40 flex-1`} id={`rename-category-${category.id}`} value={categoryEdit.name} maxLength="40" required onChange={(event) => setCategoryEdit({ ...categoryEdit, name: event.target.value })} />
            <button className="min-h-11 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-blue-400" type="submit">Сохранить</button>
            <button className="min-h-11 rounded-lg border border-slate-700 px-3 text-sm text-slate-300 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" onClick={() => setCategoryEdit(null)}>Отмена</button>
          </form> : <div className="flex min-w-0 flex-1 items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} aria-hidden="true" /><span className="truncate font-medium text-slate-200">{category.name}</span></div>}
          {!categoryEdit || categoryEdit.id !== category.id ? <div className="flex gap-2"><button className="min-h-10 rounded-lg border border-slate-700 px-3 text-sm text-slate-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" onClick={() => setCategoryEdit({ id: category.id, name: category.name })}>Переименовать</button><button className="min-h-10 rounded-lg border border-red-900 px-3 text-sm text-red-300 hover:bg-red-950/50 focus-visible:outline-2 focus-visible:outline-red-400" type="button" onClick={() => deleteCategory(category.id)}>Удалить</button></div> : null}
        </li>)}</ul>}
      </section>

      <section className="grid gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg sm:grid-cols-2">
        <div><h2 className="mb-1 text-lg font-semibold text-white">Тема</h2><p className="text-sm text-slate-400">Выберите оформление приложения.</p></div>
        <div className="flex items-center justify-start gap-3 sm:justify-end"><span className="text-sm text-slate-300">{theme === "dark" ? "Тёмная" : "Светлая"}</span><button className={`relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${theme === "light" ? "border-amber-300 bg-amber-100" : "border-slate-600 bg-slate-700"}`} type="button" role="switch" aria-checked={theme === "light"} aria-label={theme === "light" ? "Включить тёмную тему" : "Включить светлую тему"} onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}><span className={`absolute left-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-200 ${theme === "light" ? "translate-x-7" : "translate-x-0"}`}><i className={`bi ${theme === "light" ? "bi-sun-fill text-amber-500" : "bi-moon-stars-fill text-indigo-600"}`} aria-hidden="true" /></span></button></div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg" aria-labelledby="settings-data-heading">
        <div><h2 className="text-lg font-semibold text-white" id="settings-data-heading">Данные</h2><p className="mt-1 text-sm text-slate-400">Экспортировать список расходов в JSON. Сейчас в списке: {expenses.length}.</p><p className="mt-1 text-xs text-slate-500">Текущий лимит: {formatMoney(Number(form.monthlyBudget), form.currency)}</p></div>
        <button className="min-h-11 rounded-lg border border-slate-600 px-4 font-semibold text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-400" type="button" onClick={exportExpenses}>Экспорт данных</button>
      </section>
    </div>
  </div>;
}
