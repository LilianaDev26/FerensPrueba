import express from "express";
import cors from "cors";
import taskRoutes from "./src/routes/task.routes.js";
import { sequelize } from "./src/config/db.js";

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Prefijo /api
app.use("/api", taskRoutes);

// Iniciar servidor
app.listen(3000, async () => {
  try {
    await sequelize.authenticate();
    console.log("Conexión a BD establecida.");
    console.log("API escuchando en http://localhost:3000");
  } catch (error) {
    console.error("Error al conectar la BD:", error);
  }
});
