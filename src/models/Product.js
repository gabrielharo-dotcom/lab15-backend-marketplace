const { DataTypes } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("Product", {
  nombre: { type: DataTypes.STRING(150), allowNull: false },
  precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: false },
  ImageUrl: { type: DataTypes.STRING(600), allowNull: true },
}, { tableName: "products" });
