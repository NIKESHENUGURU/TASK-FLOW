import Task from "../models/Task.js";

const taskFields = new Set(["title", "description", "status", "priority", "dueDate"]);
const taskStatuses = new Set(["pending", "in-progress", "completed"]);
const taskPriorities = new Set(["low", "medium", "high"]);

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function parseDueDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const datePart = /^(\d{4}-\d{2}-\d{2})(?:T|$)/.exec(value)?.[1];
  if (datePart) {
    const calendarDate = new Date(`${datePart}T00:00:00.000Z`);
    if (
      Number.isNaN(calendarDate.getTime()) ||
      calendarDate.toISOString().slice(0, 10) !== datePart
    ) {
      return null;
    }
  }

  return date;
}

function validateTaskInput(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "Request body must be a JSON object");
  }

  const unknownFields = Object.keys(body).filter((field) => !taskFields.has(field));
  if (unknownFields.length > 0) {
    throw createHttpError(400, `Unknown task field: ${unknownFields.join(", ")}`);
  }

  if (!partial && !Object.hasOwn(body, "title")) {
    throw createHttpError(400, "Title is required");
  }

  if (partial && Object.keys(body).length === 0) {
    throw createHttpError(400, "At least one task field must be provided");
  }

  const taskInput = {};

  if (Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      throw createHttpError(400, "Title must be a non-empty string");
    }
    taskInput.title = body.title.trim();
  }

  if (Object.hasOwn(body, "description")) {
    if (typeof body.description !== "string") {
      throw createHttpError(400, "Description must be a string");
    }
    taskInput.description = body.description;
  }

  if (Object.hasOwn(body, "status")) {
    if (typeof body.status !== "string" || !taskStatuses.has(body.status)) {
      throw createHttpError(
        400,
        "Status must be pending, in-progress, or completed",
      );
    }
    taskInput.status = body.status;
  }

  if (Object.hasOwn(body, "priority")) {
    if (typeof body.priority !== "string" || !taskPriorities.has(body.priority)) {
      throw createHttpError(400, "Priority must be low, medium, or high");
    }
    taskInput.priority = body.priority;
  }

  if (Object.hasOwn(body, "dueDate")) {
    if (body.dueDate === null) {
      taskInput.dueDate = null;
    } else {
      const dueDate =
        typeof body.dueDate === "string" && body.dueDate.trim().length > 0
          ? parseDueDate(body.dueDate)
          : null;
      if (!dueDate) {
        throw createHttpError(400, "Due date must be a valid date string");
      }
      taskInput.dueDate = dueDate;
    }
  }

  return taskInput;
}

export async function createTask(req, res) {
  const task = await Task.create(validateTaskInput(req.body));
  res.status(201).json(task);
}

export async function getTasks(req, res) {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.json(tasks);
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw createHttpError(404, "Task not found");
  }
  res.json(task);
}

export async function updateTask(req, res) {
  const taskInput = validateTaskInput(req.body, { partial: true });
  const task = await Task.findByIdAndUpdate(req.params.id, taskInput, {
    new: true,
    runValidators: true,
  });
  if (!task) {
    throw createHttpError(404, "Task not found");
  }
  res.json(task);
}

export async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw createHttpError(404, "Task not found");
  }
  res.json({ message: "Task deleted successfully" });
}
