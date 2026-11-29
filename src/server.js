require("dotenv").config({ quiet: true });
const sequelize = require("./config/database");
const app = require("./app");
const prepareSchema = require("./config/prepare");

async function start() {
  await sequelize.authenticate();
  console.log("Conexión MySQL establecida.");
  await prepareSchema();
  const port = Number(process.env.PORT || 3001);
  app.listen(port, "0.0.0.0", () => console.log("API disponible en http://localhost:" + port + "/api"));
}

start().catch(async (error) => {
  console.error("No se pudo iniciar la API:", error.message);
  await sequelize.close();
  process.exitCode = 1;
});
