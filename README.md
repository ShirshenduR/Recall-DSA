# Recall

**DSA Spaced-Repetition Trainer** — a dark-mode desktop app (Tauri + React) backed by a FastAPI + PostgreSQL server that schedules algorithm review sessions using an SM-2-inspired algorithm and LLM-graded explanations.

---

## Project Structure

```
Recall/
├── backend/          # FastAPI application (Python)
│   ├── api/
│   │   ├── auth.py       # JWT verification (Supabase)
│   │   └── routes.py     # All API endpoints
│   ├── services/
│   │   ├── leetcode.py   # LeetCode submission sync
│   │   └── llm.py        # Groq LLM grading
│   ├── crud.py           # DB queries (all user-scoped)
│   ├── database.py       # SQLAlchemy engine (PostgreSQL)
│   ├── models.py         # ORM models
│   ├── schemas.py        # Pydantic schemas
│   ├── main.py           # FastAPI app, CORS
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .env.example
│
└── frontend/         # Tauri + React + TypeScript desktop app
    ├── src/
    │   ├── screens/
    │   │   ├── Login.tsx          # Google OAuth via system browser
    │   │   ├── LearningPath.tsx   # Phase-based curriculum view
    │   │   ├── ProblemList.tsx    # Filterable problem table
    │   │   ├── ProblemDetail.tsx  # Problem + LLM explanation grader
    │   │   ├── ReviewDashboard.tsx# Due-today list + weak-pattern chart
    │   │   └── Settings.tsx       # LeetCode sync, logout
    │   ├── lib/
    │   │   ├── api.ts     # Axios client with JWT interceptor
    │   │   └── utils.ts
    │   ├── components/ui/ # shadcn/ui components
    │   ├── App.tsx        # Router + deep-link OAuth handler
    │   └── main.tsx
    ├── src-tauri/         # Rust/Tauri shell
    │   ├── src/lib.rs
    │   ├── tauri.conf.json
    │   └── Cargo.toml
    ├── .env.example
    └── package.json
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Desktop shell | Tauri v2 |
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 + shadcn/ui |
| HTTP client | Axios (auto-attaches JWT) |
| State / data | Zustand + TanStack Query |
| Charts | Recharts |
| Auth | Google OAuth via Supabase Auth |
| Secure storage | `@tauri-apps/plugin-store` |
| Deep linking | `@tauri-apps/plugin-deep-link` |
| Backend | FastAPI + SQLAlchemy |
| Database | PostgreSQL 15 |
| LLM grading | Groq API |
| Container | Docker + docker-compose |

---

## Prerequisites

- **Rust** — [install via rustup](https://rustup.rs/)
- **Node.js** ≥ 18 and npm
- **Python** 3.10+
- **Docker & docker-compose** (for the backend)
- A **Supabase** project with Google OAuth enabled
- A **Groq** API key

---

## Quick Start

### 1 — Backend

```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL, SUPABASE_JWT_SECRET, GROQ_API_KEY

docker-compose up --build
# API runs at http://localhost:8000
# Postgres runs at localhost:5432
```

### 2 — Frontend (Desktop App)

```bash
cd frontend
cp .env.example .env
# Fill in VITE_API_URL and VITE_AUTH_URL

npm install
npm run tauri dev   # Opens the native Recall window with HMR
```

To build a distributable binary:

```bash
npm run tauri build
# Outputs to frontend/src-tauri/target/release/bundle/
```

---

## Authentication Flow

1. User clicks **"Continue with Google"** on the Login screen.
2. The system browser opens the Supabase Google OAuth URL.
3. After consent, Supabase redirects to `recall://auth?token=<jwt>`.
4. Tauri's deep-link plugin intercepts the `recall://` URL scheme, extracts the token, and saves it to the secure Tauri store.
5. All subsequent API calls attach the JWT as a `Bearer` token via an Axios interceptor.
6. The FastAPI backend verifies the JWT using the `SUPABASE_JWT_SECRET` and provisions/retrieves the user record.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SUPABASE_JWT_SECRET` | Found in Supabase Dashboard → Settings → API |
| `GROQ_API_KEY` | From [console.groq.com](https://console.groq.com) |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:8000/api`) |
| `VITE_AUTH_URL` | Supabase OAuth URL with `redirect_to=recall://auth` |

---

## API Endpoints

All endpoints require `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/learning-path` | Phases + current user progress |
| `GET` | `/api/problems` | Problem list (filter: `?pattern=&company=`) |
| `POST` | `/api/attempts` | Log a problem attempt |
| `GET` | `/api/review-queue` | Due-today patterns for the user |
| `POST` | `/api/grade-explanation` | Submit explanation → Groq score + feedback |
| `POST` | `/api/sync-leetcode` | Sync submissions by LeetCode username |

---

## Deployment (Hugging Face Spaces)

1. Create a new **Docker Space** on Hugging Face.
2. Push the `backend/` directory contents to the Space repo.
3. Add Secrets in the Space settings: `DATABASE_URL`, `SUPABASE_JWT_SECRET`, `GROQ_API_KEY`.
4. The Space auto-detects the `Dockerfile` and boots the FastAPI server.
5. Point `VITE_API_URL` in the desktop app's `.env` to the Space URL.

---

## License

MIT
