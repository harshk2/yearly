# Yearly

Yearly is a personal planning app for turning a big-picture view of the year into manageable goals, recurring habits, and day-to-day tasks. It also provides a calendar and a place to capture notes. The React frontend uses an Express API backed by MongoDB to persist data.

## Features

- A dashboard with yearly and weekly summaries, active goals, habit check-ins, and today's tasks.
- Create, edit, filter, track progress for, and delete goals.
- Create and manage recurring habits, check-ins, and streaks.
- Organize dated tasks by category and priority; track completion.
- Browse a calendar and manage searchable, categorized notes.
- Persist application data through the MongoDB-backed API.

## Technology stack

- **MongoDB** with **Mongoose**
- **Express** and **Node.js**
- **React** and **TypeScript**
- **Vite**

## Screenshots

Screenshots are not included yet. Add screenshots in this section before submission, for example:

| Dashboard | Goals |
| --- | --- |
| _Add dashboard screenshot_ | _Add goals screenshot_ |

| Habits | Calendar |
| --- | --- |
| _Add habits screenshot_ | _Add calendar screenshot_ |

## Project structure

```text
.
├── README.md
├── yearly-client/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── api/             # Frontend API clients and data types
│       ├── components/      # Shared UI and feature components
│       ├── pages/           # Dashboard, calendar, goals, habits, notes, tasks
│       └── utils/
└── yearly-server/
    ├── .env.example
    ├── package.json
    └── src/
        ├── config/          # Environment and database configuration
        ├── controllers/
        ├── middleware/
        ├── models/          # Mongoose schemas
        ├── routes/
        └── utils/
```

## Prerequisites

- Node.js **20.19+** (or **22.12+**) and npm. Vite 7 requires these Node.js versions.
- A MongoDB instance, either local or MongoDB Atlas.
- Git to clone the repository.

## Installation and environment

Clone the repository, then install each app's locked dependencies:

```sh
git clone <repository-url>
cd <repository-directory>
cd yearly-server
npm ci
cd ../yearly-client
npm ci
```

Create local environment files from the examples. Run these commands from the repository root in PowerShell:

```powershell
Copy-Item yearly-server\.env.example yearly-server\.env
Copy-Item yearly-client\.env.example yearly-client\.env
```

Or in a POSIX shell:

```sh
cp yearly-server/.env.example yearly-server/.env
cp yearly-client/.env.example yearly-client/.env
```

Configure the following values:

### Backend: `yearly-server/.env`

| Variable | Purpose | Example/default |
| --- | --- | --- |
| `PORT` | Express listening port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/yearly` |
| `CLIENT_ORIGIN` | Frontend origin allowed by CORS | `http://localhost:5173` |
| `NODE_ENV` | Runtime environment | `development` |

For Atlas, replace `MONGODB_URI` with the connection string from your Atlas cluster and use your own credentials. Keep credentials private; do not commit `.env` files.

### Frontend: `yearly-client/.env`

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for the backend API | `http://localhost:5000/api` |

Update this value if the backend runs at a different address. Vite exposes `VITE_*` values to browser code, so do not put secrets in frontend environment variables.

## Run locally

Start the backend in one terminal:

```sh
cd yearly-server
npm run dev
```

Start the frontend in another terminal:

```sh
cd yearly-client
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The backend health endpoint is `http://localhost:5000/api/health`. Its `database` field reports the current MongoDB connection state. If MongoDB is unavailable, the server can still start, but data API calls will not work until the database connects.

## API

All routes are prefixed with `/api`. Resource IDs are MongoDB document IDs. Successful reads and updates return JSON; creates return `201` with the created resource; deletes return `204` with no body. Invalid input returns `400`, and a resource that does not exist returns `404`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Server status, database connection state, uptime, and timestamp |
| `GET` | `/goals` | List goals |
| `POST` | `/goals` | Create a goal (`title`, `category`, `targetDate`; optional `description`, `progress`) |
| `GET` | `/goals/:id` | Get a goal |
| `PUT` | `/goals/:id` | Partially update a goal (`title`, `description`, `category`, `targetDate`, `progress`) |
| `DELETE` | `/goals/:id` | Delete a goal |
| `GET` | `/tasks` | List tasks |
| `POST` | `/tasks` | Create a task (`title`, `dueDate`, `category`; optional `description`, `priority`, `completed`) |
| `GET` | `/tasks/:id` | Get a task |
| `PUT` | `/tasks/:id` | Partially update a task (`title`, `description`, `dueDate`, `priority`, `category`, `completed`) |
| `DELETE` | `/tasks/:id` | Delete a task |
| `GET` | `/habits` | List habits |
| `POST` | `/habits` | Create a habit (`title`, `frequency`; optional `description`, `completions`) |
| `GET` | `/habits/:id` | Get a habit |
| `PUT` | `/habits/:id` | Partially update a habit (`title`, `description`, `frequency`, `completions`) |
| `DELETE` | `/habits/:id` | Delete a habit |
| `GET` | `/notes` | List notes |
| `POST` | `/notes` | Create a note (`title`, `content`; optional `category`) |
| `GET` | `/notes/:id` | Get a note |
| `PUT` | `/notes/:id` | Partially update a note (`title`, `content`, `category`) |
| `DELETE` | `/notes/:id` | Delete a note |

Send JSON request bodies with `Content-Type: application/json`. Dates use `YYYY-MM-DD`. Goal categories are `Health`, `Learning`, `Career`, `Finance`, `Personal`, and `Travel`; goal status is derived from progress (`not_started`, `in_progress`, or `completed`). Task priority is `low`, `medium`, or `high`. A habit frequency is `{ "kind": "daily", "weekdays": [] }` or `{ "kind": "selected_weekdays", "weekdays": [1, 3, 5] }`, where weekday numbers are 0 (Sunday) through 6 (Saturday); habit completions are date strings. Note categories are `Reflection`, `Ideas`, `Plans`, `Learning`, and `Personal` (or an empty string).

## Checks and production build

Build the frontend (this also runs the TypeScript project build):

```sh
cd yearly-client
npm run build
```

Serve the generated `yearly-client/dist/` output with a static web server or preview it locally:

```sh
cd yearly-client
npm run preview
```

Start the backend for production with:

```sh
cd yearly-server
npm start
```

The project currently has no automated test script or test files. A basic backend JavaScript syntax check can be run from the repository root in PowerShell:

```powershell
Get-ChildItem yearly-server\src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Code0-assisted development record

| Development activity | How Code0 helped | Independent verification | Outcome |
| --- | --- | --- | --- |
| Project documentation | Reviewed the project scripts, environment configuration, routes, and frontend API clients to prepare setup, feature, and API documentation. | Cross-checked the README instructions against both `package.json` files, the route/controller implementations, and the `.env.example` files. | Added root-level setup and API documentation, including screenshot placeholders. |
| Git and environment hygiene | Reviewed and expanded the frontend and backend ignore rules. | Used `git check-ignore` to check local environment files, dependencies, and build output; checked tracked paths and scanned project files for credential patterns. | Local `.env` files, `node_modules`, and build output are ignored; only the safe environment examples are tracked. |
| Dependency security review | Inspected the backend audit report and dependency paths, and compared available compatible package versions and the Mongoose migration requirements. | Confirmed installed and latest-in-range versions with `npm ls` and npm registry metadata; tried non-forced `npm audit fix` and reran `npm audit`. | No safe compatible fix was available without a major or out-of-range dependency change, so no dependency upgrade was made; outstanding findings are documented for follow-up. |
| Build and backend validation | Ran the frontend production build and syntax checks for the backend source. | Checked the build and `node --check` command results, along with `git diff --check`. | Frontend build, backend syntax checks, and diff validation passed. |
