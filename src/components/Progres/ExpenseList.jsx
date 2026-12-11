import ExpenseCard from "./ExpenseCard.jsx";

const ExpenseList = ({ expenses, userId, onUpdated, categories = [], currency = "RUB" }) => {
  if (expenses.length === 0) {
    return <p className="text-slate-400">Расходов пока нет.</p>;
  }

  return (
    <ul className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {expenses.map((expense) => (
        <ExpenseCard key={expense.id} expense={expense} userId={userId} onUpdated={onUpdated} category={categories.find((item) => item.id === expense.categoryId) ?? null} categories={categories} currency={currency} />
      ))}
    </ul>
  );
};

export default ExpenseList;
