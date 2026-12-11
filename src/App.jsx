import Navbar from "./components/Navbar/Navbar.jsx";
import Categories from "./components/Projects/Categories.jsx";
import Home from "./components/Home/Home.jsx";
import ExpensesPage from "./pages/ExpensesPage.jsx";
import Today from "./pages/Today.jsx";
import Calendar from "./pages/Calendar.jsx";
import Statistics from "./pages/Statistics.jsx";
import Settings from "./pages/Settings.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ROUTES from "./Routes.js";
import { Routes, Route, useLocation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import useUser from "./Hooks/useUser.js";
import useCategories from "./Hooks/useCategories.js";
import client from "./api/client.js";
import { userStore } from "./Helper/userStore.js";
import "./App.scss";

function App() {
  const { pathname } = useLocation();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const user = useUser();
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(Boolean(user?.id));
  const [transactionsError, setTransactionsError] = useState("");
  const [expensesLoading, setExpensesLoading] = useState(Boolean(user?.id));
  const [expensesError, setExpensesError] = useState("");
  const [profile, setProfile] = useState(null);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("app-theme") === "light" ? "light" : "dark"; }
    catch { return "dark"; }
  });
  const expensesRequest = useRef(0);
  const transactionsRequest = useRef(0);
  const categoryStore = useCategories(user?.id);

  const loadExpenses = useCallback(async () => {
    const requestId = ++expensesRequest.current;
    if (!user?.id) {
      setExpenses([]);
      setExpensesLoading(false);
      setExpensesError("");
      return;
    }
    setExpensesLoading(true);
    try {
      const { data } = await client.get(`/users/${user.id}/expenses`);
      if (requestId !== expensesRequest.current) return;
      setExpenses(data);
      setExpensesError("");
    } catch (error) {
      if (requestId !== expensesRequest.current) return;
      setExpensesError(error.response?.data?.error ?? "Не удалось загрузить расходы.");
    } finally {
      if (requestId === expensesRequest.current) setExpensesLoading(false);
    }
  }, [user?.id]);

  const loadTransactions = useCallback(async () => {
    const requestId = ++transactionsRequest.current;
    if (!user?.id) { setTransactions([]); setTransactionsLoading(false); setTransactionsError(""); return; }
    setTransactionsLoading(true);
    try {
      const { data } = await client.get(`/users/${user.id}/transactions`);
      if (requestId !== transactionsRequest.current) return;
      setTransactions(data);
      setTransactionsError("");
    } catch (error) {
      if (requestId === transactionsRequest.current) {
        setTransactions([]);
        setTransactionsError(error.response?.data?.error ?? "Не удалось загрузить историю расходов.");
      }
    } finally {
      if (requestId === transactionsRequest.current) setTransactionsLoading(false);
    }
  }, [user?.id]);

  const reloadData = useCallback(() => Promise.all([loadExpenses(), loadTransactions()]), [loadExpenses, loadTransactions]);

  useEffect(() => { reloadData(); }, [reloadData]);
  useEffect(() => {
    if (!user?.id) { setProfile(null); return; }
    let active = true;
    client.get(`/users/${user.id}`).then(({ data }) => { if (active) setProfile(data); }).catch(() => { if (active) setProfile(null); });
    return () => { active = false; };
  }, [user?.id]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("app-theme", theme); } catch { /* Theme still applies for this session. */ }
  }, [theme]);

  const handleDeleteCategory = async (categoryId) => {
    await categoryStore.deleteCategory(categoryId);
    if (selectedCategoryId === categoryId) setSelectedCategoryId(null);
    await reloadData();
  };

  return (
    <div className={`App${isAuthPage ? " auth-app" : ""}`}>
      <main className={isAuthPage ? "auth-layout" : ""}>
        {!isAuthPage && <div className="RightBar">
          <Navbar />
          <Categories
            userId={user?.id}
            categories={categoryStore.categories}
            loading={categoryStore.loading}
            selectedCategoryId={selectedCategoryId}
            onSelect={setSelectedCategoryId}
            onCreate={categoryStore.createCategory}
            onUpdate={categoryStore.updateCategory}
            onDelete={handleDeleteCategory}
          />
        </div>}
        <Routes>
          <Route path={ROUTES.MYTASK} element={<Home expenses={expenses} expensesLoading={expensesLoading} expensesError={expensesError} onReloadExpenses={reloadData} categories={categoryStore.categories} selectedCategoryId={selectedCategoryId} onResetCategory={() => setSelectedCategoryId(null)} monthlyBudget={profile?.monthlyBudget} currency={profile?.currency} />} />
          <Route path={ROUTES.TODAY} element={<ProtectedRoute><Today expenses={expenses} transactions={transactions} loading={expensesLoading || transactionsLoading} error={expensesError || transactionsError} onReload={reloadData} categories={categoryStore.categories} dailyBudget={profile?.dailyBudget} currency={profile?.currency} /></ProtectedRoute>} />
          <Route path={ROUTES.CALENDAR} element={<ProtectedRoute><Calendar transactions={transactions} loading={expensesLoading || transactionsLoading} error={expensesError || transactionsError} dailyBudget={profile?.dailyBudget} currency={profile?.currency} categories={categoryStore.categories} /></ProtectedRoute>} />
          <Route path={ROUTES.STATISTICS} element={<ProtectedRoute><Statistics transactions={transactions} loading={expensesLoading || transactionsLoading} error={expensesError || transactionsError} categories={categoryStore.categories} currency={profile?.currency} /></ProtectedRoute>} />
          <Route path={ROUTES.SETINGS} element={<ProtectedRoute><Settings user={profile ?? user} expenses={expenses} categories={categoryStore.categories} theme={theme} onThemeChange={setTheme} onUpdateProfile={async (values) => {
            const { data } = await client.patch(`/users/${user.id}`, values);
            setProfile(data);
            if (values.name) userStore.login(data);
            return data;
          }} onUpdateCategory={categoryStore.updateCategory} onDeleteCategory={handleDeleteCategory} /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/expenses" element={<ProtectedRoute><ExpensesPage expenses={expenses} loading={expensesLoading} error={expensesError} onReload={reloadData} categories={categoryStore.categories} selectedCategoryId={selectedCategoryId} onResetCategory={() => setSelectedCategoryId(null)} monthlyBudget={profile?.monthlyBudget} currency={profile?.currency} /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
