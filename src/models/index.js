const { DataTypes } = require("sequelize");
const db = require("../config/database");
const Product = require("./Product");

const Category = db.define("Category", {
  nombre: { type: DataTypes.STRING(80), allowNull: false, unique: true },
}, { tableName: "Categories" });

const Role = db.define("Role", {
  nombre: { type: DataTypes.ENUM("CUSTOMER", "ADMIN"), allowNull: false, unique: true },
}, { tableName: "Roles" });

const User = db.define("User", {
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(160), allowNull: false },
}, { tableName: "Users" });

const Session = db.define("Session", {
  id: { type: DataTypes.CHAR(64), primaryKey: true },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
}, { tableName: "Sessions" });

const Purchase = db.define("Purchase", {
  producto: { type: DataTypes.STRING(150), allowNull: false },
  precioUnitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  cantidad: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
}, { tableName: "Purchases" });

Product.belongsTo(Category, { foreignKey: "CategoryId", onDelete: "SET NULL" });
User.belongsTo(Role, { foreignKey: { name: "RoleId", allowNull: false }, onDelete: "RESTRICT" });
Session.belongsTo(User, { foreignKey: { name: "UserId", allowNull: false }, onDelete: "CASCADE" });
Purchase.belongsTo(User, { foreignKey: { name: "UserId", allowNull: false }, onDelete: "RESTRICT" });
Purchase.belongsTo(Product, { foreignKey: "ProductId", onDelete: "SET NULL" });

module.exports = { Product, Category, Role, User, Session, Purchase };
