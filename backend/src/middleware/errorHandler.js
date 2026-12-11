export function notFound(req, res) {
  res.status(404).json({ error: "Маршрут не найден" });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
}
