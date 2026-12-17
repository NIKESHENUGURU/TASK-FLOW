import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardSummary from "./components/DashboardSummary.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "./lib/tasksApi.js";
import { TASK_PRIORITIES, TASK_STATUSES } from "./lib/taskOptions.js";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [notice, setNotice] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [busyTaskId, setBusyTaskId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const loadTasks = useCallback(() => {
    setIsLoading(true);
    setLoadError("");
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getTasks()
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error("The API returned an unexpected task list.");
        }
        if (active) {
          setTasks(result);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const visibleTasks = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch =
        !searchTerm ||
        task.title.toLowerCase().includes(searchTerm) ||
        (task.description || "").toLowerCase().includes(searchTerm);
      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [priorityFilter, search, statusFilter, tasks]);

  async function handleSaveTask(taskInput) {
    setIsSaving(true);
    setNotice(null);
    try {
      if (editingTask) {
        const updatedTask = await updateTask(editingTask._id, taskInput);
        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task._id === updatedTask._id ? updatedTask : task,
          ),
        );
        setEditingTask(null);
        setNotice({ type: "success", message: "Your task has been updated." });
      } else {
        const newTask = await createTask(taskInput);
        setTasks((currentTasks) => [newTask, ...currentTasks]);
        setNotice({ type: "success", message: "Your task has been created." });
      }
      return true;
    } catch (error) {
      setNotice({ type: "error", message: error.message });
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      return;
    }

    setBusyTaskId(task._id);
    setNotice(null);
    try {
      await deleteTask(task._id);
      setTasks((currentTasks) =>
        currentTasks.filter((currentTask) => currentTask._id !== task._id),
      );
      if (editingTask?._id === task._id) {
        setEditingTask(null);
      }
      setNotice({ type: "success", message: "Your task has been deleted." });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setBusyTaskId("");
    }
  }

  async function handleStatusChange(task, status) {
    setBusyTaskId(task._id);
    setNotice(null);
    try {
      const updatedTask = await updateTask(task._id, { status });
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask._id === updatedTask._id ? updatedTask : currentTask,
        ),
      );
      setNotice({
        type: "success",
        message: `Status changed to ${status.replace("-", " ")}.`,
      });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setBusyTaskId("");
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="TaskFlow home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="m5 12 4.2 4.2L19 6.5" />
            </svg>
          </span>
          <span>TaskFlow</span>
        </a>
        <div className="topbar-note">
          <span className="connection-dot" />
          <span>Smart task manager</span>
        </div>
      </header>

      <section className="welcome-section">
        <div>
          <p className="eyebrow">Your day, in focus</p>
          <h1>Make space for your best work.</h1>
          <p className="welcome-copy">
            A clear view of what matters, and a calmer way to get it done.
          </p>
        </div>
        <div className="welcome-decoration" aria-hidden="true">
          <span className="decoration-orbit orbit-one" />
          <span className="decoration-orbit orbit-two" />
          <span className="decoration-spark">✦</span>
        </div>
      </section>

      <DashboardSummary tasks={tasks} />

      <section className="workspace">
        <div className="task-workspace">
          <div className="workspace-heading">
            <div>
              <p className="eyebrow">Your workspace</p>
              <h2>Tasks</h2>
            </div>
            <span className="task-count">
              {visibleTasks.length} {visibleTasks.length === 1 ? "task" : "tasks"}
            </span>
          </div>

          <div className="filters" aria-label="Filter tasks">
            <label className="search-field">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <input
                type="search"
                placeholder="Search your tasks"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className="filter-field">
              <span className="visually-hidden">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                {TASK_STATUSES.map((status) => (
                  <option value={status} key={status}>
                    {status.replace("-", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="filter-field">
              <span className="visually-hidden">Filter by priority</span>
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
              >
                <option value="all">All priorities</option>
                {TASK_PRIORITIES.map((priority) => (
                  <option value={priority} key={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {notice && (
            <div className={`notice notice-${notice.type}`} role="status">
              <span aria-hidden="true">
                {notice.type === "success" ? "✓" : "!"}
              </span>
              {notice.message}
              <button
                type="button"
                className="notice-dismiss"
                aria-label="Dismiss message"
                onClick={() => setNotice(null)}
              >
                ×
              </button>
            </div>
          )}

          <TaskList
            tasks={visibleTasks}
            isLoading={isLoading}
            error={loadError}
            onRetry={loadTasks}
            onEdit={setEditingTask}
            onDelete={handleDeleteTask}
            onStatusChange={handleStatusChange}
            busyTaskId={busyTaskId}
            hasFilters={Boolean(search || statusFilter !== "all" || priorityFilter !== "all")}
          />
        </div>

        <aside className="form-panel">
          <TaskForm
            key={editingTask?._id || "new-task"}
            initialTask={editingTask}
            isSaving={isSaving}
            onSubmit={handleSaveTask}
            onCancel={() => setEditingTask(null)}
          />
          <div className="focus-note">
            <span className="focus-note-icon" aria-hidden="true">
              ✦
            </span>
            <p>
              <strong>Small steps add up.</strong>
              <span>Focus on one thing at a time. You&apos;ve got this.</span>
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default App;
