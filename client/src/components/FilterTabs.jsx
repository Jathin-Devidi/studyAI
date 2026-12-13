import { useTasks } from "../context/TaskContext";

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In-Progress" },
  { id: "completed", label: "Completed" }
];

export default function FilterTabs() {
  const { filter, setFilter, statusCounts } = useTasks();

  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {FILTER_OPTIONS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={filter === tab.id}
          className={`filter-tab ${filter === tab.id ? "active" : ""}`}
          onClick={() => setFilter(tab.id)}
        >
          <span>{tab.label}</span>
          <span className="tab-badge">{statusCounts[tab.id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
