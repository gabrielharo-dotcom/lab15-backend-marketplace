const { DataTypes } = require("sequelize");
const db = require("./database");
const { Role } = require("../models");

async function prepareSchema() {
  await db.sync();
  const schema = db.getQueryInterface();
  const fields = await schema.describeTable("products");
  if (!fields.ImageUrl) {
    await schema.addColumn("products", "ImageUrl", { type: DataTypes.STRING(600), allowNull: true });
  }
  if (!fields.CategoryId) {
    await schema.addColumn("products", "CategoryId", {
      type: DataTypes.INTEGER, allowNull: true, references: { model: "Categories", key: "id" },
      onDelete: "SET NULL", onUpdate: "CASCADE",
    });
  }
  for (const nombre of ["CUSTOMER", "ADMIN"]) await Role.findOrCreate({ where: { nombre } });
}

module.exports = prepareSchema;
