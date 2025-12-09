import Header from "../components/Header.jsx";
import TaskList from "../components/TaskList.jsx";
import TaskForm from "../components/TaskForm.jsx";
import Loader from "../components/Loader.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { useTasks } from "../hooks/useTasks.js";

function HomePage() {
  const { tasks, loading, error, addTask, editTask, removeTask, toggleComplete } = useTasks();

  return (
    <div className="container">
      <Header />
      {loading && <Loader />}
      {error && <ErrorBanner message={error} />}
      <TaskForm onSubmit={addTask} />
      <TaskList
        tasks={tasks}
        editTask={editTask}
        removeTask={removeTask}
        toggleComplete={toggleComplete}
      />
    </div>
  );
}

export default HomePage;
