export default function SearchBar({ searchTerm, onSearchChange }) {
  return (
    <div className="search-bar">
      <input
        type="search"
        placeholder="Search tasks by title or subject..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search tasks"
      />
      {searchTerm && (
        <button
          type="button"
          className="btn-clear-search"
          onClick={() => onSearchChange("")}
        >
          Clear
        </button>
      )}
    </div>
  );
}
