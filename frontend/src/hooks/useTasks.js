import { useState, useEffect } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/api";

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cargar tareas
  const loadTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Error al cargar tareas");
    }
    setLoading(false);
  };


    useEffect(() => {
        loadTasks();
    }, []);

    // Agrega este useEffect temporal para ver los cambios de tasks
    useEffect(() => {
        console.log("Tareas cargadas:", tasks);
    }, [tasks]);


  // Crear tarea
  const addTask = async (title) => {
    try {
      const newTask = await createTask({ title, completed: false });
      setTasks((prev) => [...prev, newTask]);
    } catch (err) {
      setError(err.message || "Error al crear tarea");
    }
  };

  // Editar tarea
  const editTask = async (id, title) => {
    try {
      const updated = await updateTask(id, { title });
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, title: updated.title } : t))
      );
    } catch (err) {
      setError(err.message || "Error al editar tarea");
    }
  };

  // Eliminar tarea
  const removeTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message || "Error al eliminar tarea");
    }
  };

  // Marcar como completada
  const toggleComplete = async (id) => {
    const task = tasks.find((t) => t._id === id);
    if (!task) return;

    try {
      const updated = await updateTask(id, { completed: !task.completed });
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, completed: updated.completed } : t))
      );
    } catch (err) {
      setError(err.message || "Error al actualizar tarea");
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  return { tasks, loading, error, addTask, editTask, removeTask, toggleComplete };
}
