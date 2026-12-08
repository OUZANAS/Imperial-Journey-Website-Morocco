import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT || 5000);
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: clientUrl }));

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use((request, response) => {
  response.status(404).json({ error: "Route not found" });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Imperial Journey API listening on http://127.0.0.1:${port}`);
});
