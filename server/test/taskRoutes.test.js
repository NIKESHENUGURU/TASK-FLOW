import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import app from "../src/app.js";
import Task from "../src/models/Task.js";

const taskId = "507f1f77bcf86cd799439011";
const timestamp = new Date("2026-01-01T00:00:00.000Z");
const storedTask = {
  _id: taskId,
  title: "Existing task",
  description: "A saved task",
  status: "pending",
  priority: "medium",
  createdAt: timestamp,
  updatedAt: timestamp,
};

const originalMethods = {};
let server;
let baseUrl;

before(async () => {
  for (const method of [
    "create",
    "find",
    "findById",
    "findByIdAndUpdate",
    "findByIdAndDelete",
  ]) {
    originalMethods[method] = Task[method];
  }

  Task.create = async (input) => ({
    _id: taskId,
    status: "pending",
    priority: "medium",
    ...input,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  Task.find = () => ({ sort: async () => [storedTask] });
  Task.findById = async (id) => (id === taskId ? storedTask : null);
  Task.findByIdAndUpdate = async (id, input) =>
    id === taskId
      ? { ...storedTask, ...input, updatedAt: new Date() }
      : null;
  Task.findByIdAndDelete = async (id) => (id === taskId ? storedTask : null);

  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  for (const [method, original] of Object.entries(originalMethods)) {
    Task[method] = original;
  }
});

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  return {
    response,
    body: await response.json(),
  };
}

test("Task API routes", async (t) => {
  await t.test("preserves the health endpoint", async () => {
    const { response, body } = await request("/api/health");
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: "ok" });
  });

  await t.test("creates a task with trimmed title and defaults", async () => {
    const { response, body } = await request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "  Write tests  " }),
    });

    assert.equal(response.status, 201);
    assert.equal(body.title, "Write tests");
    assert.equal(body.status, "pending");
    assert.equal(body.priority, "medium");
    assert.ok(body.createdAt);
    assert.ok(body.updatedAt);
  });

  await t.test("model applies defaults, trimming, and timestamps", async () => {
    const task = new Task({ title: "  Model task  " });
    await task.validate();

    assert.equal(task.title, "Model task");
    assert.equal(task.status, "pending");
    assert.equal(task.priority, "medium");
    assert.ok(Task.schema.path("createdAt"));
    assert.ok(Task.schema.path("updatedAt"));
  });

  await t.test("rejects invalid task input", async () => {
    const { response, body } = await request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "   ", status: "blocked" }),
    });

    assert.equal(response.status, 400);
    assert.match(body.error, /Title must be a non-empty string/);

    for (const invalidInput of [
      { title: "Task", status: "blocked" },
      { title: "Task", priority: "urgent" },
      { title: "Task", dueDate: "2025-02-31" },
      { title: "Task", unexpected: true },
    ]) {
      const invalid = await request("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invalidInput),
      });
      assert.equal(invalid.response.status, 400);
    }
  });

  await t.test("lists tasks", async () => {
    const { response, body } = await request("/api/tasks");
    assert.equal(response.status, 200);
    assert.equal(body.length, 1);
    assert.equal(body[0]._id, taskId);
  });

  await t.test("gets a task and handles invalid or missing IDs", async () => {
    const found = await request(`/api/tasks/${taskId}`);
    assert.equal(found.response.status, 200);
    assert.equal(found.body.title, "Existing task");

    const invalid = await request("/api/tasks/not-an-id");
    assert.equal(invalid.response.status, 400);

    const missing = await request("/api/tasks/507f1f77bcf86cd799439012");
    assert.equal(missing.response.status, 404);
  });

  await t.test("updates a task and rejects an empty update", async () => {
    const updated = await request(`/api/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.status, "completed");

    const missing = await request("/api/tasks/507f1f77bcf86cd799439012", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });
    assert.equal(missing.response.status, 404);

    const empty = await request(`/api/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(empty.response.status, 400);
  });

  await t.test("deletes a task and reports when it is missing", async () => {
    const deleted = await request(`/api/tasks/${taskId}`, { method: "DELETE" });
    assert.equal(deleted.response.status, 200);
    assert.equal(deleted.body.message, "Task deleted successfully");

    const missing = await request("/api/tasks/507f1f77bcf86cd799439012", {
      method: "DELETE",
    });
    assert.equal(missing.response.status, 404);
  });
});
