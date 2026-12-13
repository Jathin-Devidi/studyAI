import { useState } from "react";
import Header from "./components/Header";
import AddTaskForm from "./components/AddTaskForm";
import TaskList from "./components/TaskList";
import "./App.css";

const INITIAL_TASKS = [
  {
    id: "task-001",
    title: "Initialize React app with Vite",
    subject: "React",
    priority: "high",
    status: "completed"
  },
  {
    id: "task-002",
    title: "Build reusable TaskCard and TaskList components",
    subject: "React",
    priority: "medium",
    status: "in-progress"
  }
];

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const handleAddTask = ({ title, subject, priority }) => {
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      subject,
      priority,
      status: "pending"
    };

    setTasks((prevTasks) => [newTask, ...prevTasks]);
  };

  return (
    <div className="app-shell">
      <Header />
      <main className="main-container">
        <AddTaskForm onAddTask={handleAddTask} />
        <TaskList tasks={tasks} />
      </main>
    </div>
  );
}
