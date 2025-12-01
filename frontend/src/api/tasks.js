import axios from "axios";

// Tomamos la URL desde la variable de entorno
const API_URL = import.meta.env.VITE_API_URL;

export const getTasks = () => axios.get(API_URL);
export const createTask = (task) => axios.post(API_URL, task);
export const updateTask = (id, data) => axios.patch(`${API_URL}/${id}`, data);
export const deleteTask = (id) => axios.delete(`${API_URL}/${id}`);
