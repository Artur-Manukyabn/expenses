export function requireFields(fields) {
  return (req, res, next) => {
    for (const field of fields) {
      if (typeof req.body?.[field] !== "string" || !req.body[field].trim()) {
        return res.status(400).json({ error: `Поле ${field} обязательно` });
      }
    }
    next();
  };
}

export function validateCredentials(req, res, next) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Введите корректный email" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "Пароль должен содержать не менее 6 символов" });
  }
  next();
}
