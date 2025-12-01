import { Router } from "express";
import Task from "../models/task.js";

const router = Router();

// Crear tarea
router.post("/tasks", async (req, res) => {
  try {
    const { title, description, status, dueDate, priority } = req.body;

    const task = await Task.create({ title, description, status, dueDate, priority });
    res.status(201).json(task);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Obtener todas las tareas + filtros
router.get("/tasks", async (req, res) => {
  try {
    const { title, status } = req.query;
    const where = {};

    if (title) where.title = title;
    if (status) where.status = status;

    const tasks = await Task.findAll({ where });
    res.json(tasks);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener una tarea por ID
router.get("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });

    res.json(task);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar tarea
router.patch("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });

    await task.update(req.body);
    res.json(task);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Eliminar tarea
router.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });

    await task.destroy();
    res.json({ message: "Tarea eliminada" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
