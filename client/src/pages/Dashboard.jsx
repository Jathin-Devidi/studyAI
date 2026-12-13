import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import StatsBar from "../components/StatsBar";
import AddTaskForm from "../components/AddTaskForm";
import SearchBar from "../components/SearchBar";
import FilterTabs from "../components/FilterTabs";
import TaskList from "../components/TaskList";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function Dashboard() {
  const { user } = useAuth();
  const {
    tasks,
    filteredTasks,
    statusCounts,
    loading,
    error,
    setSimulateError,
    retryFetch
  } = useTasks();

  return (
    <>
      <section className="dashboard-banner">
        <div>
          <h2>Welcome back, {user?.name || "Student"}</h2>
          <p className="subtitle">Manage your study roadmap and track task completion.</p>
        </div>
        <button
          type="button"
          className="btn-action btn-edit"
          onClick={() => setSimulateError(true)}
          title="Test ErrorMessage & Retry UI"
        >
          Test API Error
        </button>
      </section>

      <StatsBar
        stats={{
          total: statusCounts.all,
          pending: statusCounts.pending,
          inProgress: statusCounts["in-progress"],
          completed: statusCounts.completed
        }}
      />

      <AddTaskForm />

      <section className="task-list-section" aria-label="Manage Tasks">
        <div className="task-list-header">
          <h2>Your Study Tasks</h2>
          <span className="task-count">
            Showing {filteredTasks.length} of {tasks.length}
          </span>
        </div>

        <SearchBar />
        <FilterTabs />

        {loading ? (
          <LoadingSpinner message="Fetching tasks from StudyAI service..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={retryFetch} />
        ) : (
          <TaskList />
        )}
      </section>
    </>
  );
}
