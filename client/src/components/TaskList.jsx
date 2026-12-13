import { useTasks } from "../context/TaskContext";
import TaskCard from "./TaskCard";

export default function TaskList() {
  const { filteredTasks } = useTasks();

  if (!filteredTasks || filteredTasks.length === 0) {
    return (
      <div className="empty-state">
        <p>No matching study tasks found. Try adding a task or adjusting your search/filters!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {filteredTasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
