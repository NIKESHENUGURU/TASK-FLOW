const statusLabels = {
  pending: "Pending",
  "in-progress": "In progress",
  completed: "Completed",
};

function formatDueDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Invalid due date";
  }
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function isOverdue(value, status) {
  if (!value || status === "completed") {
    return false;
  }
  const dueDate = value.slice(0, 10);
  const today = new Date();
  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  return dueDate < todayDate;
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  isBusy,
}) {
  return (
    <article className="task-card">
      <div className="task-card-main">
        <div className="task-card-title-row">
          <h3>{task.title}</h3>
          <span className={`status-pill status-${task.status}`}>
            {statusLabels[task.status] || task.status}
          </span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-details">
          <span className={`priority-label priority-${task.priority}`}>
            <i aria-hidden="true" />
            {task.priority} priority
          </span>
          {task.dueDate && (
            <span
              className={`due-date${isOverdue(task.dueDate, task.status) ? " overdue" : ""}`}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <rect x="3" y="5" width="14" height="12" rx="2" />
                <path d="M6.5 3v4M13.5 3v4M3 9h14" />
              </svg>
              {formatDueDate(task.dueDate)}
              {isOverdue(task.dueDate, task.status) && <b>Overdue</b>}
            </span>
          )}
        </div>
      </div>

      <div className="task-card-actions">
        <label className="status-control">
          <span className="visually-hidden">Change status for {task.title}</span>
          <select
            value={task.status}
            onChange={(event) => onStatusChange(task, event.target.value)}
            disabled={isBusy}
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="icon-button"
          aria-label={`Edit ${task.title}`}
          onClick={() => onEdit(task)}
          disabled={isBusy}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="m13.5 4.5 2 2M4 16l3.7-.8 8.1-8.1a1.4 1.4 0 0 0-2-2l-8.1 8.1L4 16Z" />
          </svg>
        </button>
        <button
          type="button"
          className="icon-button icon-button-danger"
          aria-label={`Delete ${task.title}`}
          onClick={() => onDelete(task)}
          disabled={isBusy}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4.5 6h11M8 6V4h4v2m2.5 0-.7 10H6.2L5.5 6M8 9v4m4-4v4" />
          </svg>
        </button>
      </div>
    </article>
  );
}

export default function TaskList({
  tasks,
  isLoading,
  error,
  onRetry,
  onEdit,
  onDelete,
  onStatusChange,
  busyTaskId,
  hasFilters,
}) {
  if (isLoading) {
    return (
      <div className="state-card loading-state" role="status">
        <span className="loader" />
        <strong>Loading your tasks</strong>
        <p>Getting your workspace ready...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card error-state" role="alert">
        <span className="state-icon">!</span>
        <strong>We couldn&apos;t load your tasks</strong>
        <p>{error}</p>
        <button type="button" className="button button-secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-card empty-state">
        <span className="empty-illustration" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <strong>{hasFilters ? "No tasks match those filters" : "A fresh start"}</strong>
        <p>
          {hasFilters
            ? "Try a different search or clear one of your filters."
            : "Your task list is clear. Add a task when you are ready."}
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          isBusy={busyTaskId === task._id}
        />
      ))}
    </div>
  );
}
