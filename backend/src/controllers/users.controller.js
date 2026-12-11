import { createDefaultCategories, newId, publicUser, readDatabase, writeDatabase } from "../services/storage.service.js";

function collectionKey(req) { return req.params.collection ?? "projects"; }
async function findUser(id) {
  const database = await readDatabase();
  return { database, user: database.users.find((item) => item.id === id) };
}

export async function listUsers(req, res, next) {
  try {
    const database = await readDatabase();
    const users = database.users.filter((user) => !req.query.email || user.email === req.query.email);
    res.json(users.map(publicUser));
  } catch (error) { next(error); }
}
export async function getUser(req, res, next) {
  try {
    const { user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    res.json(publicUser(user));
  } catch (error) { next(error); }
}
export async function createUser(req, res, next) {
  try {
    const database = await readDatabase();
    if (database.users.some((user) => user.email.toLowerCase() === req.body.email.toLowerCase())) return res.status(400).json({ error: "Email уже зарегистрирован" });
    const user = { id: newId(), ...req.body, ProfileIMG: "", projects: [], categories: createDefaultCategories(), expenses: [], transactions: [], monthlyBudget: 60000, dailyBudget: 2000, currency: "RUB" };
    database.users.push(user);
    await writeDatabase(database);
    res.status(201).json(publicUser(user));
  } catch (error) { next(error); }
}
export async function updateUser(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    Object.assign(user, req.body);
    await writeDatabase(database);
    res.json(publicUser(user));
  } catch (error) { next(error); }
}
export async function deleteUser(req, res, next) {
  try {
    const database = await readDatabase();
    const index = database.users.findIndex((user) => user.id === req.params.id);
    if (index < 0) return res.status(404).json({ error: "Пользователь не найден" });
    database.users.splice(index, 1);
    await writeDatabase(database);
    res.json({});
  } catch (error) { next(error); }
}
export async function listItems(req, res, next) {
  try {
    const { user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    res.json(user[collectionKey(req)] ?? []);
  } catch (error) { next(error); }
}
export async function createItem(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const key = collectionKey(req);
    const item = { id: newId(), ...req.body };
    user[key] ??= [];
    user[key].push(item);
    await writeDatabase(database);
    res.status(201).json(item);
  } catch (error) { next(error); }
}
export async function updateItem(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const item = (user[collectionKey(req)] ?? []).find((entry) => entry.id === req.params.itemId);
    if (!item) return res.status(404).json({ error: "Запись не найдена" });
    Object.assign(item, req.body, { id: item.id });
    await writeDatabase(database);
    res.json(item);
  } catch (error) { next(error); }
}
export async function deleteItem(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const key = collectionKey(req);
    const items = user[key] ?? [];
    const index = items.findIndex((entry) => entry.id === req.params.itemId);
    if (index < 0) return res.status(404).json({ error: "Запись не найдена" });
    items.splice(index, 1);
    await writeDatabase(database);
    res.json({});
  } catch (error) { next(error); }
}

export async function listCategories(req, res, next) {
  try {
    const { user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    res.json(user.categories ?? []);
  } catch (error) { next(error); }
}

function parseCategory(body, existing = {}) {
  const name = body.name === undefined ? existing.name : String(body.name).trim();
  const color = body.color === undefined ? (existing.color ?? "#6B7280") : body.color;
  const icon = body.icon === undefined ? (existing.icon ?? "tag") : body.icon;
  if (typeof name !== "string" || name.length < 1 || name.length > 40) return { error: "Название категории должно содержать от 1 до 40 символов" };
  if (typeof color !== "string" || !/^#[\da-fA-F]{6}$/.test(color)) return { error: "Цвет должен быть в формате #RRGGBB" };
  if (typeof icon !== "string" || !icon.trim()) return { error: "Иконка должна быть непустой строкой" };
  return { value: { name, color, icon: icon.trim() } };
}

function validateCategoryId(user, body, isCreate) {
  if (!isCreate && !Object.hasOwn(body, "categoryId")) return null;
  const categoryId = body.categoryId ?? null;
  if (categoryId !== null && (typeof categoryId !== "string" || !user.categories?.some((category) => category.id === categoryId))) {
    return "Категория не найдена";
  }
  return null;
}

export async function createCategory(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const parsed = parseCategory(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    user.categories ??= [];
    if (user.categories.some((category) => category.name.toLowerCase() === parsed.value.name.toLowerCase())) return res.status(400).json({ error: "Категория с таким названием уже существует" });
    const category = { id: newId(), ...parsed.value };
    user.categories.push(category);
    await writeDatabase(database);
    res.status(201).json(category);
  } catch (error) { next(error); }
}

export async function updateCategory(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const category = (user.categories ?? []).find((item) => item.id === req.params.categoryId);
    if (!category) return res.status(404).json({ error: "Категория не найдена" });
    const parsed = parseCategory(req.body, category);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    if (user.categories.some((item) => item.id !== category.id && item.name.toLowerCase() === parsed.value.name.toLowerCase())) return res.status(400).json({ error: "Категория с таким названием уже существует" });
    Object.assign(category, parsed.value);
    await writeDatabase(database);
    res.json(category);
  } catch (error) { next(error); }
}

export async function deleteCategory(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const index = (user.categories ?? []).findIndex((item) => item.id === req.params.categoryId);
    if (index < 0) return res.status(404).json({ error: "Категория не найдена" });
    user.categories.splice(index, 1);
    for (const expense of user.expenses ?? []) {
      if (expense.categoryId === req.params.categoryId) expense.categoryId = null;
    }
    for (const transaction of user.transactions ?? []) {
      if (transaction.categoryId === req.params.categoryId) transaction.categoryId = null;
    }
    await writeDatabase(database);
    res.json({});
  } catch (error) { next(error); }
}

export async function createExpense(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const { title, minValue, maxValue, currentAmount } = req.body;
    if (typeof title !== "string" || !title.trim() || ![minValue, maxValue, currentAmount].every((value) => Number.isFinite(Number(value)))) {
      return res.status(400).json({ error: "Укажите название и числовые значения расхода" });
    }
    const categoryError = validateCategoryId(user, req.body, true);
    if (categoryError) return res.status(400).json({ error: categoryError });
    const expense = { id: newId(), title: title.trim(), minValue: Number(minValue), maxValue: Number(maxValue), currentAmount: Number(currentAmount), categoryId: req.body.categoryId ?? null };
    user.expenses ??= [];
    user.expenses.push(expense);
    user.transactions ??= [];
    if (expense.currentAmount > 0) user.transactions.push({ id: newId(), expenseId: expense.id, title: expense.title, categoryId: expense.categoryId, amount: expense.currentAmount, date: new Date().toISOString() });
    await writeDatabase(database);
    res.status(201).json(expense);
  } catch (error) { next(error); }
}

export async function updateExpense(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const expense = (user.expenses ?? []).find((item) => item.id === req.params.itemId);
    if (!expense) return res.status(404).json({ error: "Расход не найден" });
    const categoryError = validateCategoryId(user, req.body, false);
    if (categoryError) return res.status(400).json({ error: categoryError });
    if (req.body.title !== undefined && (typeof req.body.title !== "string" || !req.body.title.trim())) return res.status(400).json({ error: "Название расхода обязательно" });
    for (const key of ["minValue", "maxValue", "currentAmount"]) {
      if (req.body[key] !== undefined && !Number.isFinite(Number(req.body[key]))) return res.status(400).json({ error: `${key} должен быть числом` });
    }
    const updates = { ...req.body };
    if (updates.title !== undefined) updates.title = updates.title.trim();
    for (const key of ["minValue", "maxValue", "currentAmount"]) if (updates[key] !== undefined) updates[key] = Number(updates[key]);
    const amountDifference = updates.currentAmount === undefined ? 0 : updates.currentAmount - Number(expense.currentAmount || 0);
    Object.assign(expense, updates, { id: expense.id });
    if (amountDifference !== 0) {
      user.transactions ??= [];
      user.transactions.push({ id: newId(), expenseId: expense.id, title: expense.title, categoryId: expense.categoryId ?? null, amount: amountDifference, date: new Date().toISOString() });
    }
    await writeDatabase(database);
    res.json(expense);
  } catch (error) { next(error); }
}

export async function listTransactions(req, res, next) {
  try {
    const { user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    let transactions = user.transactions ?? [];
    if (req.query.from) transactions = transactions.filter((item) => item.date.slice(0, 10) >= req.query.from.slice(0, 10));
    if (req.query.to) transactions = transactions.filter((item) => item.date.slice(0, 10) <= req.query.to.slice(0, 10));
    res.json(transactions);
  } catch (error) { next(error); }
}

export async function createTransaction(req, res, next) {
  try {
    const { database, user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const amount = Number(req.body.amount);
    if (!req.body.expenseId || !Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: "Выберите расход и укажите сумму больше нуля" });
    const expense = (user.expenses ?? []).find((item) => item.id === req.body.expenseId);
    if (!expense) return res.status(404).json({ error: "Расход не найден" });
    const transaction = { id: newId(), expenseId: expense.id, title: expense.title, categoryId: expense.categoryId ?? null, amount, date: new Date().toISOString() };
    expense.currentAmount = Number(expense.currentAmount || 0) + amount;
    user.transactions ??= [];
    user.transactions.push(transaction);
    await writeDatabase(database);
    res.status(201).json(transaction);
  } catch (error) { next(error); }
}

export async function listExpenses(req, res, next) {
  try {
    const { user } = await findUser(req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    let expenses = user.expenses ?? [];
    if (req.query.categoryId !== undefined) {
      const categoryId = req.query.categoryId === "null" || req.query.categoryId === "" ? null : req.query.categoryId;
      expenses = expenses.filter((expense) => (expense.categoryId ?? null) === categoryId);
    }
    res.json(expenses);
  } catch (error) { next(error); }
}
