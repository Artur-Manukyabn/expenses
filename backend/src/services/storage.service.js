import { readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dataPath = join(dirname(fileURLToPath(import.meta.url)), "../data/db.json");
let pendingWrites = Promise.resolve();
const defaultCategories = [
  { id: "c1", name: "Food", color: "#F97316", icon: "utensils" },
  { id: "c2", name: "Transport", color: "#3B82F6", icon: "car" },
  { id: "c3", name: "Rent", color: "#8B5CF6", icon: "home" },
  { id: "c4", name: "Health", color: "#10B981", icon: "heart" },
  { id: "c5", name: "Other", color: "#6B7280", icon: "tag" },
];

function migrateDatabase(database) {
  let changed = false;
  for (const user of database.users ?? []) {
    if (!Array.isArray(user.categories) || user.categories.length === 0) {
      user.categories = defaultCategories.map((category) => ({ ...category }));
      changed = true;
    }
    for (const expense of user.expenses ?? []) {
      if (!Object.hasOwn(expense, "categoryId")) {
        const category = user.categories.find((item) => item.name.toLowerCase() === expense.title?.toLowerCase());
        expense.categoryId = category?.id ?? null;
        changed = true;
      }
    }
    if (!Array.isArray(user.transactions) || (user.transactions.length === 0 && (user.expenses ?? []).some((expense) => Number(expense.currentAmount) > 0))) {
      const date = new Date().toISOString();
      user.transactions = (user.expenses ?? [])
        .filter((expense) => Number(expense.currentAmount) > 0)
        .map((expense) => ({
          id: randomUUID(),
          expenseId: expense.id,
          title: expense.title,
          categoryId: expense.categoryId ?? null,
          amount: Number(expense.currentAmount),
          date,
        }));
      changed = true;
    }
    if (user.monthlyBudget === undefined) { user.monthlyBudget = 60000; changed = true; }
    if (user.dailyBudget === undefined) { user.dailyBudget = 2000; changed = true; }
    if (user.currency === undefined) { user.currency = "RUB"; changed = true; }
  }
  return changed;
}

export async function readDatabase() {
  const database = JSON.parse(await readFile(dataPath, "utf8"));
  if (migrateDatabase(database)) await writeDatabase(database);
  return database;
}

export async function initializeDatabase() {
  await readDatabase();
}

export const createDefaultCategories = () => defaultCategories.map((category) => ({ ...category }));

export function writeDatabase(database) {
  const write = pendingWrites.then(async () => {
    const temporaryPath = `${dataPath}.${randomUUID()}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, "utf8");
    await rename(temporaryPath, dataPath);
  });
  pendingWrites = write.catch(() => {});
  return write;
}

export const newId = () => randomUUID();
export const publicUser = ({ password, ...user }) => user;
