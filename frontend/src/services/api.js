const API_URL = "http://localhost:4000/api/tasks";

// Obtener todas las tareas
export async function getTasks() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Error al obtener tareas");
  return await res.json();
}

// Crear nueva tarea
export async function createTask(task) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });

  if (!res.ok) throw new Error("Error al crear tarea");
  return await res.json();
}

// Obtener tarea por ID
export async function getTaskById(id) {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) throw new Error("Error al obtener tarea");
  return await res.json();
}

// Actualizar tarea
export async function updateTask(id, updates) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });

  if (!res.ok) throw new Error("Error al actualizar tarea");
  return await res.json();
}

// Eliminar tarea
export async function deleteTask(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) throw new Error("Error al eliminar tarea");
  return true;
}
