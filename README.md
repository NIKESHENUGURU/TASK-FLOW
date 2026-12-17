# TaskFlow

TaskFlow is a MERN task manager for creating, organizing, and tracking everyday work. Its React dashboard reads task data from an Express API backed by MongoDB.

## Features

- Create, view, edit, and delete tasks.
- Set a task title, optional description and due date, priority, and status.
- Search tasks and filter by status or priority.
- View total, pending, in-progress, and completed task counts.
- See loading, empty, success, and error states in the interface.
- Validate API input and report invalid IDs and missing tasks with clear HTTP errors.

## Technology

- **MongoDB** with **Mongoose** for task storage.
- **Express.js** and **Node.js** for the REST API.
- **React** and **Vite** for the JavaScript frontend.

## Project structure

```text
TaskFlow-CodeZero/
├── client/                      # Vite React application
│   ├── src/
│   │   ├── components/          # Dashboard, task form, and task list
│   │   ├── lib/                 # API client and shared task options
│   │   ├── App.jsx              # Page state, filters, and task actions
│   │   └── main.jsx             # React entry point
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── CodeZero-usage.md        # Record of implementation activities
├── server/
│   ├── src/
│   │   ├── config/db.js         # MongoDB connection
│   │   ├── controllers/         # Task request handlers and validation
│   │   ├── models/Task.js       # Mongoose task model
│   │   ├── routes/              # REST API routes
│   │   ├── app.js               # Express middleware and route setup
│   │   └── server.js            # Connects to MongoDB, then starts Express
│   ├── test/                    # Backend API tests
│   ├── .env.example
│   └── package.json
└── .gitignore
```

`server/.env` is a local-only file and is ignored by Git. Each application has its own `package.json` and lockfile; there is no root npm workspace.

## Prerequisites

- Node.js **20.19.x or later in the 20.x line**, or **22.12 or newer**, as required by the installed Vite version.
- npm.
- A MongoDB Atlas cluster or another reachable MongoDB instance.

## Install dependencies

From the repository root, install the backend and frontend dependencies separately:

```powershell
Set-Location .\server
npm install
```

In another terminal:

```powershell
Set-Location .\client
npm install
```

## Configure MongoDB

From `server`, create a local environment file if one does not already exist:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `server/.env` and replace the placeholders in `MONGODB_URI` with your own MongoDB connection details. Use a URI that includes a database name, for example:

```dotenv
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-hostname>/<database-name>?retryWrites=true&w=majority&appName=<application-name>
```

The placeholders above are illustrative only. Do not commit `server/.env` or paste credentials into source files. The server loads this value at startup and does not listen for requests unless the MongoDB connection succeeds.

## Run the applications

Start the backend in one terminal:

```powershell
Set-Location .\server
npm run dev
```

Start the frontend in a second terminal:

```powershell
Set-Location .\client
npm run dev
```

Vite prints the local frontend URL, normally `http://localhost:5173`. The API listens at `http://localhost:5000`; its health check is `http://localhost:5000/api/health`. The frontend currently uses the fixed API URL `http://localhost:5000/api/tasks`.

The server allows the Vite origin `http://localhost:5173` by default. If Vite uses a different port, configure the backend's `CLIENT_URL` to match and update the frontend API URL if the backend port changes.

## API endpoints

All task endpoints use the base path `http://localhost:5000/api/tasks`. Successful task responses use JSON; errors use `{ "error": "..." }`.

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check that Express is responding | `200` |
| `POST` | `/api/tasks` | Create a task | `201` |
| `GET` | `/api/tasks` | List tasks, newest first | `200` |
| `GET` | `/api/tasks/:id` | Get one task by MongoDB ID | `200` |
| `PUT` | `/api/tasks/:id` | Update one or more task fields | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task | `200` |

Task fields:

| Field | Type | Rules |
| --- | --- | --- |
| `title` | String | Required, non-empty after trimming |
| `description` | String | Optional |
| `status` | String | `pending`, `in-progress`, or `completed`; defaults to `pending` |
| `priority` | String | `low`, `medium`, or `high`; defaults to `medium` |
| `dueDate` | Date | Optional; send a valid date string such as `2026-12-31` |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose timestamps |

For example, a create request can send:

```json
{
  "title": "Prepare a project demo",
  "description": "Review the main workflow",
  "status": "pending",
  "priority": "high",
  "dueDate": "2026-12-31"
}
```

`PUT` accepts a partial update but requires at least one recognized task field. A `dueDate` of `null` clears the due date. Invalid input or an invalid MongoDB ID returns `400`; a valid ID with no matching task returns `404`; unexpected server failures return `500`.

## Tests and production build

Run backend tests from the `server` folder:

```powershell
npm test
```

The Node.js test runner exercises the health endpoint, task routes, validation, ID and missing-task handling, and model defaults. Route tests stub Mongoose model methods, so they do not require a live MongoDB connection.

Run the frontend lint check and create a production build from `client`:

```powershell
npm run lint
npm run build
```

Vite writes the production files to `client/dist`. To serve that build locally for a preview, run `npm run preview` from `client`.

## Validation and error handling

The API rejects missing or blank titles, invalid status and priority values, invalid due dates, and unrecognized fields. It validates MongoDB IDs before database lookup and distinguishes invalid IDs from tasks that do not exist. Express centralizes JSON error responses; unexpected server errors are logged and returned as a generic `500` message. JSON request bodies are limited to 10 KB.

Recorded implementation checks include passing backend tests, frontend lint and production-build checks, an invalid MongoDB URI startup check, and local health/CORS and Vite page checks. The developer independently verified a successful MongoDB Atlas connection, task persistence through the CRUD API, and browser-based frontend workflows including task creation, status updates, search, filtering, and deletion. Automated backend route tests use mocked Mongoose methods and therefore do not independently verify database persistence. . See [the CodeZero activity log](docs/CodeZero-usage.md) for what was and was not independently verified.

## Known limitations

- There is no authentication or per-user task isolation.
- Task search and filters run in the browser after the full task list is fetched; the API does not provide pagination or server-side filtering.
- The frontend API URL is hardcoded for local development and is not yet configurable for deployment.
- The automated backend route tests use mocked model methods; they do not prove persistence against a live Atlas cluster.
- No automated frontend component or end-to-end tests are configured.
- Deployment, production environment management, and monitoring are not configured.


## Application Screenshots

### 1. TaskFlow Dashboard
![TaskFlow Dashboard](docs/screenshots/01-dashboard.png)

### 2. Create a Task
![Create Task](docs/screenshots/02-create-task.png)

### 3. Search and Filter
![Search and Filter](docs/screenshots/03-search-filter.png)

### 4. Update Task Status
![Update Task Status](docs/screenshots/04-update-status.png)

### 5. GitHub Repository
![GitHub Repository](docs/screenshots/05-github-repository.png)

## AI Development Experience – CodeZero

I used the CodeZero VS Code extension during the development of TaskFlow to assist with understanding the project, implementation, integration, and documentation.

The following are five development activities:

1. **Project understanding and architecture:** Used CodeZero to inspect the project requirements and plan the MERN application structure.
2. **MERN scaffolding:** Used CodeZero to create the initial Express backend and React frontend. Independently verified that both applications started successfully.
3. **MongoDB integration:** Used CodeZero to implement the MongoDB connection. Independently verified the Atlas connection.
4. **Task API development:** Used CodeZero to implement the task model, CRUD endpoints, validation, and error handling. Independently tested the API operations and ran the backend test suite.
5. **Frontend and documentation:** Used CodeZero to develop the React task management interface and project documentation. Independently tested task creation, status updates, search, filtering, and deletion, and verified the production build.

For more details, see [CodeZero Development Activity Log](docs/CodeZero-usage.md).
