import "dotenv/config";
import app from "./src/app.js";
import { initializeDatabase } from "./src/services/storage.service.js";

const port = Number(process.env.PORT) || 4000;
await initializeDatabase();
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
