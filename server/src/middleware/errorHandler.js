import mongoose from "mongoose";
import { ApiError } from "../errors.js";

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);
  if (error instanceof ApiError) {
    return response.status(error.status).json({ error: error.message });
  }
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ error: "Invalid JSON" });
  }
  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "Request body too large" });
  }
  if (error.status === 415) {
    return response.status(415).json({ error: "Unsupported body encoding" });
  }
  if (error instanceof mongoose.Error.VersionError || error instanceof mongoose.Error.DocumentNotFoundError) {
    return response.status(409).json({ error: "Journey changed. Reload the saved trip." });
  }
  if (error instanceof URIError) {
    return response.status(400).json({ error: "Invalid URL encoding" });
  }

  const { mongo } = mongoose;
  if (error instanceof mongo.MongoNotConnectedError ||
      error instanceof mongo.MongoNetworkError ||
      error instanceof mongo.MongoServerSelectionError ||
      error instanceof mongo.MongoTopologyClosedError ||
      (error instanceof mongo.MongoServerError && error.code === 50)) {
    return response.status(503).json({ error: "Database unavailable" });
  }

  console.error("Unexpected API error", error.name);
  response.status(500).json({ error: "Internal server error" });
}
