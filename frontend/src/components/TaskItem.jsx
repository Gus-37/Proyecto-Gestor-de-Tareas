function TaskItem({ task, editTask, removeTask, toggleComplete }) {
  const handleEdit = () => {
    const newTitle = prompt("Editar tarea:", task.title);
    if (newTitle) editTask(task._id, newTitle);
  };

  return (
    <li className={`task-item ${task.completed ? "completed" : ""}`}>
      <span onClick={() => toggleComplete(task._id)} style={{ cursor: "pointer" }}>
        {task.title}
      </span>
      <div className="task-actions">
        <button className="edit" onClick={handleEdit}>
          ✏️ Editar
        </button>
        <button className="delete" onClick={() => removeTask(task._id)}>
          🗑️ Eliminar
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
