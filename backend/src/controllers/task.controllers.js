import Task from "../models/task.js";
import { Op } from "sequelize";

// Filtros (q = título, estado = status)
function buildTaskWhere(query) {
  const where = {};

  if (query.q) {
    where.title = { [Op.like]: `%${query.q}%` };
  }

  if (query.status) {
    where.status = query.status;
  }

  return where;
}

export async function getTasks(req, res, next) {
  try {
    const where = buildTaskWhere(req.query);
    const tasks = await Task.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

export async function getTask(req, res, next) {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const { title, description, status, dueDate, priority } = req.body;

    if (!title) return res.status(400).json({ error: "El título es obligatorio" });
    if (!dueDate) return res.status(400).json({ error: "La fecha de vencimiento es obligatoria" });

    const task = await Task.create({ title, description, status, dueDate, priority });

    res.status(201).json(task);
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "El título debe ser único" });
    }
    next(err);
  }
}

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar la tarea
    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }

    // Actualizar solo los campos que vienen en req.body
    await task.update(req.body);

    res.json(task);
  } catch (error) {
    console.error("Error al actualizar la tarea:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};


export async function updateTaskStatus(req, res, next) {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });

    const updated = await task.update({ status: req.body.status });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return res.status(404).json({ error: "Tarea no encontrada" });

    await task.destroy();

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
