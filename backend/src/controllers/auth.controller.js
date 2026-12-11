import { createDefaultCategories, newId, publicUser, readDatabase, writeDatabase } from "../services/storage.service.js";

export async function login(req, res, next) {
  try {
    const database = await readDatabase();
    const user = database.users.find((item) => item.email.toLowerCase() === req.body.email.toLowerCase() && item.password === req.body.password);
    if (!user) return res.status(401).json({ error: "Неверный email или пароль" });
    res.json({ user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function signup(req, res, next) {
  try {
    const database = await readDatabase();
    if (database.users.some((user) => user.email.toLowerCase() === req.body.email.toLowerCase())) {
      return res.status(400).json({ error: "Email уже зарегистрирован" });
    }
    const user = { id: newId(), ...req.body, ProfileIMG: "", projects: [], categories: createDefaultCategories(), expenses: [], transactions: [], monthlyBudget: 60000, dailyBudget: 2000, currency: "RUB" };
    database.users.push(user);
    await writeDatabase(database);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function me(req, res, next) {
  try {
    const database = await readDatabase();
    const user = database.users.find((item) => item.id === (req.params.id ?? req.query.id));
    if (!req.params.id && !req.query.id) return res.status(401).json({ error: "Укажите id пользователя" });
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    res.json({ user: publicUser(user) });
  } catch (error) { next(error); }
}
