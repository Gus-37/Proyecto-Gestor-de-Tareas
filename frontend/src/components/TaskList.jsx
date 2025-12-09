import TaskItem from "./TaskItem";

function TaskList({ tasks, editTask, removeTask, toggleComplete }) {
  if (!tasks.length) return <p className="loader">No hay tareas aún</p>;

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          editTask={editTask}
          removeTask={removeTask}
          toggleComplete={toggleComplete}
        />
      ))}
    </ul>
  );
}

export default TaskList;
