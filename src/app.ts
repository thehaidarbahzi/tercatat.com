import express from "express";
import type { Express } from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { config } from "./config/index.js";

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ name: "Tercatat API", version: "1.0.0", status: "ok" });
});

app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
