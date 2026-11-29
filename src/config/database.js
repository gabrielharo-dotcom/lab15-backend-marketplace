const { Sequelize } = require("sequelize");

const ssl = process.env.DB_SSL === "true"
  ? { minVersion: "TLSv1.2", rejectUnauthorized: true, ca: process.env.DB_SSL_CA?.replace(/\\n/g, "\n") }
  : undefined;
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  dialect: "mysql",
  dialectOptions: { ssl },
  logging: false,
});

module.exports = sequelize;
