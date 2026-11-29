require("dotenv").config({ quiet: true });
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const db = require("../src/config/database");
const prepareSchema = require("../src/config/prepare");
const { Product, Category, Role, User } = require("../src/models");
const { emailValido, hashPassword } = require("../src/auth");

const inventory = [
  ["Laptop Lenovo IdeaPad 3", "Cómputo"],
  ["Mouse Logitech M280", "Periféricos"],
  ['Monitor Samsung 27"', "Cómputo"],
  ["Teclado Redragon Kumara K552", "Periféricos"],
  ["Audífonos Sony WH-CH510", "Audio"],
];

async function seed() {
  await db.authenticate();
  await prepareSchema();
  await db.transaction(async (transaction) => {
    if (!(await Product.count({ transaction }))) {
      const sql = await readFile(join(__dirname, "../sql/init-1.sql"), "utf8");
      await db.query(sql.slice(sql.indexOf("INSERT INTO")), { transaction });
    }
    for (const [nombre, categoryName] of inventory) {
      const [category] = await Category.findOrCreate({ where: { nombre: categoryName }, transaction });
      await Product.update({ CategoryId: category.id }, { where: { nombre, CategoryId: null }, transaction });
    }
    await Category.findOrCreate({ where: { nombre: "Accesorios" }, transaction });
    for (const nombre of ["CUSTOMER", "ADMIN"]) {
      const [role] = await Role.findOrCreate({ where: { nombre }, transaction });
      const email = process.env["DEMO_" + nombre + "_EMAIL"]?.toLowerCase();
      const password = process.env["DEMO_" + nombre + "_PASSWORD"];
      if (!(email || password)) continue;
      if (!emailValido(email) || !password || password.length < 8 || password.length > 128) {
        throw new Error("Credenciales de demostración inválidas para " + nombre);
      }
      const [user] = await User.findOrCreate({
        where: { email },
        defaults: { nombre: nombre === "ADMIN" ? "Administrador Demo" : "Cliente Demo", passwordHash: await hashPassword(password), RoleId: role.id },
        transaction,
      });
      if (user.RoleId !== role.id) throw new Error("El correo de demostración ya existe con otro rol.");
    }
  });
  console.log("Datos iniciales disponibles.");
}

seed().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(() => db.close());

