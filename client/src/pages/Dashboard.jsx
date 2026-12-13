import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import AddTaskForm from "../components/AddTaskForm";
import SearchBar from "../components/SearchBar";
import FilterTabs from "../components/FilterTabs";
import TaskList from "../components/TaskList";

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, filteredTasks, statusCounts } = useTasks();

  return (
    <>
      <section className="dashboard-banner">
        <div>
          <h2>Welcome back, {user?.name || "Student"}</h2>
          <p className="subtitle">Manage your study roadmap and track task completion.</p>
        </div>
        <div className="stats-row">
          <div className="stat-chip">
            <strong>{statusCounts.all}</strong>
            <span>Total</span>
          </div>
          <div className="stat-chip">
            <strong>{statusCounts.pending}</strong>
            <span>Pending</span>
          </div>
          <div className="stat-chip">
            <strong>{statusCounts.completed}</strong>
            <span>Done</span>
          </div>
        </div>
      </section>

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
        <TaskList />
      </section>
    </>
  );
}
