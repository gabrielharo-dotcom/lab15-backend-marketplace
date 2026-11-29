const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { UniqueConstraintError, ForeignKeyConstraintError } = require("sequelize");
const { Category } = require("./models");
const { login, register, authenticate, authorize } = require("./auth");
const products = require("./routes/products");

const app = express();
app.disable("x-powered-by");
if (process.env.RENDER === "true") app.set("trust proxy", 1);
const origins = (process.env.CORS_ORIGINS || "http://localhost:3000").split(",").map((origin) => origin.trim());
app.use(cors({ origin: origins, allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "16kb" }));
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: "draft-8", legacyHeaders: false,
  message: { error: "Demasiados intentos. Vuelve en unos minutos." },
});
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.post("/api/auth/register", authLimit, register);
app.post("/api/auth/login", authLimit, login);
app.get("/api/auth/session", authenticate, (req, res) => res.json({ user: req.user }));
app.post("/api/auth/logout", authenticate, async (req, res) => {
  await req.session.destroy();
  res.status(204).end();
});
app.get("/api/categories", authenticate, authorize("CUSTOMER", "ADMIN"), async (_req, res) => {
  res.json(await Category.findAll({ attributes: ["id", "nombre"], order: [["nombre", "ASC"]] }));
});
app.use("/api/products", products);
app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada." }));
app.use((error, _req, res, _next) => {
  if (error instanceof UniqueConstraintError) return res.status(409).json({ error: "El valor ya está registrado." });
  if (error instanceof ForeignKeyConstraintError) return res.status(409).json({ error: "El registro relacionado cambió. Actualiza la página." });
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "El formato JSON es inválido." });
  if (error.status === 413) return res.status(413).json({ error: "La solicitud supera el tamaño permitido." });
  console.error(error.name, error.message);
  res.status(500).json({ error: "No se pudo completar la operación." });
});
module.exports = app;
