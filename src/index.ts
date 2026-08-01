import app from "./app.js";
import { config } from "./config/index.js";
import { initDatabase } from "./db/connection.js";

await initDatabase();

app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
});
