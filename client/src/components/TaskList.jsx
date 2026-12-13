import TaskCard from "./TaskCard";

export default function TaskList({ tasks, onUpdateTask, onDeleteTask }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>No matching study tasks found. Try adding a task or adjusting your search/filters!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onUpdateTask={onUpdateTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </div>
  );
}
