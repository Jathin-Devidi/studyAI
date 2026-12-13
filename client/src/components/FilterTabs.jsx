const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In-Progress" },
  { id: "completed", label: "Completed" }
];

export default function FilterTabs({ activeFilter, onFilterChange, counts }) {
  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {FILTER_OPTIONS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeFilter === tab.id}
          className={`filter-tab ${activeFilter === tab.id ? "active" : ""}`}
          onClick={() => onFilterChange(tab.id)}
        >
          <span>{tab.label}</span>
          <span className="tab-badge">{counts[tab.id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
