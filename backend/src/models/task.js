import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Task = sequelize.define("Task", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
  },
  status: {
    type: DataTypes.ENUM("pendiente", "en progreso", "completada"),
    defaultValue: "pendiente"
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  priority: {
    type: DataTypes.ENUM("baja", "media", "alta"),
    defaultValue: "media"
  }
});

export default Task;
