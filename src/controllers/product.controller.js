const { Product, Category, Purchase } = require("../models");

const include = { model: Category, attributes: ["id", "nombre"] };
const validId = (id) => typeof id !== "undefined" && /^\d+$/.test(String(id))
  && Number(id) > 0 && Number(id) <= 2147483647;

async function findProduct(req, res, next) {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Identificador inválido." });
  req.product = await Product.findByPk(req.params.id, { include });
  if (!req.product) return res.status(404).json({ error: "Producto no encontrado." });
  next();
}

async function validateProduct(req, res, next) {
  const { nombre, precio, descripcion, CategoryId, ImageUrl } = req.body || {};
  const validPrice = (typeof precio === "string" || typeof precio === "number")
    && /^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) && Number(precio) > 0;
  if (typeof nombre !== "string" || !nombre.trim() || nombre.trim().length > 150
      || !validPrice || typeof descripcion !== "string" || !descripcion.trim() || descripcion.trim().length > 2000) {
    return res.status(400).json({ error: "Ingresa un nombre, un precio positivo y una descripción válida." });
  }
  req.productData = { nombre: nombre.trim(), precio, descripcion: descripcion.trim() };
  if (CategoryId !== undefined) {
    if (CategoryId !== null && (!validId(CategoryId) || !(await Category.findByPk(CategoryId)))) {
      return res.status(400).json({ error: "La categoría seleccionada no existe." });
    }
    req.productData.CategoryId = CategoryId;
  }
  if (ImageUrl !== undefined) {
    const url = typeof ImageUrl === "string" ? URL.parse(ImageUrl.trim()) : null;
    if (ImageUrl && (!url || url.protocol !== "https:" || url.username || url.password || url.href.length > 600)) {
      return res.status(400).json({ error: "La imagen debe tener una URL HTTPS válida." });
    }
    req.productData.ImageUrl = url?.href || null;
  }
  next();
}

async function list(req, res) {
  const { category } = req.query;
  if (category !== undefined && !validId(category)) return res.status(400).json({ error: "Categoría inválida." });
  const where = category ? { CategoryId: Number(category) } : {};
  res.json(await Product.findAll({ where, include, order: [["id", "ASC"]] }));
}

async function create(req, res) {
  const product = await Product.create(req.productData);
  res.status(201).json(await Product.findByPk(product.id, { include }));
}

async function update(req, res) {
  await req.product.update(req.productData);
  res.json(await req.product.reload({ include }));
}

async function remove(req, res) {
  await req.product.destroy();
  res.status(204).end();
}

async function buy(req, res) {
  const { cantidad } = req.body || {};
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 10) {
    return res.status(400).json({ error: "Selecciona entre 1 y 10 unidades." });
  }
  const { id, nombre, precio } = req.product;
  const purchase = await Purchase.create({
    UserId: req.user.id, ProductId: id, producto: nombre, precioUnitario: precio, cantidad,
  });
  res.status(201).json(purchase);
}

module.exports = { findProduct, validateProduct, list, create, update, remove, buy };
