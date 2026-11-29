const { promisify } = require("node:util");
const { createHash, randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { Op } = require("sequelize");
const { User, Role, Session } = require("./models");

const derive = promisify(scrypt);
const sessionHours = 12;
const digest = (token) => createHash("sha256").update(token).digest("hex");
const profile = (user) => ({ id: user.id, nombre: user.nombre, email: user.email, role: user.Role.nombre });
const emailValido = (email) => typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt, 48);
  return salt + ":" + hash.toString("hex");
}

async function verifyPassword(password, stored) {
  const [salt, hex] = (stored || "00000000000000000000000000000000:" + "0".repeat(96)).split(":");
  const hash = await derive(password, salt, 48);
  return timingSafeEqual(Buffer.from(hex, "hex"), hash);
}

async function register(req, res) {
  const { nombre, email, password } = req.body || {};
  if (typeof nombre !== "string" || !nombre.trim() || nombre.trim().length > 100 || !emailValido(email)
      || typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "Ingresa un nombre, un correo válido y una contraseña de 8 a 128 caracteres." });
  }
  const role = await Role.findOne({ where: { nombre: "CUSTOMER" } });
  const user = await User.create({
    nombre: nombre.trim(), email: email.toLowerCase(), passwordHash: await hashPassword(password), RoleId: role.id,
  });
  user.Role = role;
  res.status(201).json({ user: profile(user) });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (!emailValido(email) || typeof password !== "string" || password.length > 128) {
    return res.status(400).json({ error: "Ingresa un correo y una contraseña válidos." });
  }
  const user = await User.findOne({ where: { email: email.toLowerCase() }, include: Role });
  if (!(await verifyPassword(password, user?.passwordHash)) || !user) {
    return res.status(401).json({ error: "Correo o contraseña incorrectos." });
  }
  await Session.destroy({ where: { UserId: user.id, expiresAt: { [Op.lte]: new Date() } } });
  const token = randomBytes(32).toString("base64url");
  const expiresIn = sessionHours * 3600;
  await Session.create({ id: digest(token), UserId: user.id, expiresAt: new Date(Date.now() + expiresIn * 1000) });
  res.json({ user: profile(user), token, expiresIn });
}

async function authenticate(req, res, next) {
  const token = req.get("authorization")?.match(/^Bearer ([\w-]{43})$/i)?.[1];
  if (token) {
    const session = await Session.findOne({
      where: { id: digest(token), expiresAt: { [Op.gt]: new Date() } },
      include: { model: User, include: Role },
    });
    if (session) {
      req.session = session;
      req.user = profile(session.User);
      return next();
    }
  }
  res.status(401).json({ error: "Inicia sesión para continuar." });
}

function authorize(...roles) {
  return (req, res, next) => roles.includes(req.user.role)
    ? next() : res.status(403).json({ error: "Tu rol no tiene permiso para esta operación." });
}

module.exports = { hashPassword, register, login, authenticate, authorize, emailValido };
