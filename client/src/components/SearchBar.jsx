import { useTasks } from "../context/TaskContext";

export default function SearchBar() {
  const { searchTerm, setSearchTerm } = useTasks();

  return (
    <div className="search-bar">
      <input
        type="search"
        placeholder="Search tasks by title or subject..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        aria-label="Search tasks"
      />
      {searchTerm && (
        <button
          type="button"
          className="btn-clear-search"
          onClick={() => setSearchTerm("")}
        >
          Clear
        </button>
      )}
    </div>
  );
}
