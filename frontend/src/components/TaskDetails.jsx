function TaskDetails({ task }) {
  if (!task) return null;

  return (
    <div>
      <h2>{task.title}</h2>
      <p>Estado: {task.completed ? "Completada" : "Pendiente"}</p>
      <p>ID: {task._id}</p>
    </div>
  );
}

export default TaskDetails;
