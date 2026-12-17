const TASKS_API_URL = "http://localhost:5000/api/tasks";

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(
      "Could not reach the TaskFlow API. Check that the backend is running at http://localhost:5000.",
    );
  }

  const responseText = await response.text();
  let result;
  try {
    result = responseText ? JSON.parse(responseText) : null;
  } catch {
    if (response.ok) {
      throw new Error("The API returned an unreadable response.");
    }
  }

  if (!response.ok) {
    throw new Error(result?.error || `The request failed (${response.status}).`);
  }

  return result;
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function getTasks() {
  return request(TASKS_API_URL);
}

export function createTask(task) {
  return request(TASKS_API_URL, jsonOptions("POST", task));
}

export function updateTask(id, changes) {
  return request(
    `${TASKS_API_URL}/${encodeURIComponent(id)}`,
    jsonOptions("PUT", changes),
  );
}

export function deleteTask(id) {
  return request(`${TASKS_API_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
