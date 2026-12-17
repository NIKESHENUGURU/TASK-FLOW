import { useState } from "react";
import { TASK_PRIORITIES, TASK_STATUSES } from "../lib/taskOptions.js";

function createFormValues(task) {
  return {
    title: task?.title || "",
    description: task?.description || "",
    priority: task?.priority || "medium",
    status: task?.status || "pending",
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : "",
  };
}

export default function TaskForm({
  initialTask,
  isSaving,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => createFormValues(initialTask));
  const [formError, setFormError] = useState("");
  const isEditing = Boolean(initialTask);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setFormError("Add a title before saving your task.");
      return;
    }

    const saved = await onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
    });

    if (saved && !isEditing) {
      setForm(createFormValues(null));
      setFormError("");
    }
  }

  return (
    <div className="task-form-wrap">
      <div className="form-heading">
        <span className="form-heading-icon" aria-hidden="true">
          {isEditing ? "✎" : "+"}
        </span>
        <div>
          <p className="eyebrow">{isEditing ? "Make it yours" : "Add to your list"}</p>
          <h2>{isEditing ? "Edit task" : "Create a task"}</h2>
        </div>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <label>
          <span>Task title <b aria-hidden="true">*</b></span>
          <input
            autoFocus={isEditing}
            name="title"
            type="text"
            placeholder="What needs to get done?"
            value={form.title}
            onChange={updateField}
            required
          />
        </label>

        <label>
          <span>Description <small>Optional</small></span>
          <textarea
            name="description"
            placeholder="Add a few helpful details..."
            value={form.description}
            onChange={updateField}
            rows={3}
          />
        </label>

        <div className="form-row">
          <label>
            <span>Priority</span>
            <select name="priority" value={form.priority} onChange={updateField}>
              {TASK_PRIORITIES.map((priority) => (
                <option value={priority} key={priority}>
                  {priority[0].toUpperCase() + priority.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select name="status" value={form.status} onChange={updateField}>
              {TASK_STATUSES.map((status) => (
                <option value={status} key={status}>
                  {status.replace("-", " ")}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          <span>Due date <small>Optional</small></span>
          <input
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={updateField}
          />
        </label>

        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}

        <div className="form-actions">
          {isEditing && (
            <button
              className="button button-secondary"
              type="button"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancel
            </button>
          )}
          <button className="button button-primary" type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </div>
  );
}
