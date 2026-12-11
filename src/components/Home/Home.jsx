import AddExpenses from "../AddExpenses/AddExpenses";
import Progres from "../Progres/Progres";
import useUser from "../../Hooks/useUser.js";

import "./Home.scss";

const Home = ({ expenses = [], expensesLoading = false, expensesError = "", onReloadExpenses, categories = [], selectedCategoryId = null, onResetCategory, monthlyBudget, currency }) => {
  const user = useUser();
  const userId = user?.id;

  return (
    <div className="MyTask app-page">
      <h1 className="mb-5">Home</h1>

      <div className="mb-2 flex flex-wrap gap-3">
        <AddExpenses userId={userId} categories={categories} onSaved={onReloadExpenses} />
      </div>

      <Progres
        userId={userId}
        expenses={expenses}
        isLoading={expensesLoading}
        error={expensesError}
        monthlyBudget={monthlyBudget}
        currency={currency}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onResetCategory={onResetCategory}
        onUpdated={onReloadExpenses}
      />
    </div>
  );
};

export default Home;
