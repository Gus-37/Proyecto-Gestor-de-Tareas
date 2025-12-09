import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getTask } from "../services/api";
import TaskDetails from "../components/TaskDetails";
import Loader from "../components/Loader";
import ErrorBanner from "../components/ErrorBanner";

function DetailsPage() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getTask(id);
        setTask(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  return (
    <div>
      {loading && <Loader />}
      {error && <ErrorBanner message={error} />}

      <TaskDetails task={task} />
    </div>
  );
}

export default DetailsPage;
