import express from "express"; 
import cors from "cors";               
import taskRoutes from "./routes/task.routes.js";
import errorHandler from "./middlewares/error.js";

const app = express();

// Middlewares
app.use(cors());                        
app.use(express.json());

// Rutas
app.use("/api/tasks", taskRoutes);

// Middleware de manejo de errores
app.use(errorHandler);

export default app;
