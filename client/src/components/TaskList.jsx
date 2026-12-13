import { useTasks } from "../context/TaskContext";
import TaskCard from "./TaskCard";
import EmptyState from "./EmptyState";

export default function TaskList() {
  const {
    filteredTasks,
    tasks,
    searchTerm,
    filter,
    setSearchTerm,
    setFilter,
    updateTask,
    deleteTask
  } = useTasks();

  if (!filteredTasks || filteredTasks.length === 0) {
    const isFiltered = tasks.length > 0 && (searchTerm || filter !== "all");
    return (
      <EmptyState
        title={isFiltered ? "No matching tasks found" : "No study tasks yet"}
        description={
          isFiltered
            ? "No tasks match your current search or filter criteria."
            : "Create your first study task using the form above to get started!"
        }
        actionLabel={isFiltered ? "Reset Filters" : undefined}
        onAction={
          isFiltered
            ? () => {
                setSearchTerm("");
                setFilter("all");
              }
            : undefined
        }
      />
    );
  }

  return (
    <div className="task-list">
      {filteredTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
        />
      ))}
    </div>
  );
}
