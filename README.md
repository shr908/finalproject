# TaskManager

A production-ready, multi-tenant team task management application.

**Stack:** Spring Boot 3 · PostgreSQL 16 · JWT auth · React 18 · TypeScript · Vite · Tailwind CSS · Docker

## Features

- Email + password authentication with JWT (access + refresh)
- Multi-tenant **organizations** with a unique join code
- **Team invitations** with copyable invite links
- **Tasks**: CRUD, assignment, priority, due dates, progress, status
- **Comments** on tasks
- **Member management** with role-based access
- Protected React routes with auth context
- One-command Docker deployment (Postgres + backend + frontend)

## Quick start (Docker)

```bash
cp .env.example .env
# (optional) edit .env to set DB password, JWT secret, ports
docker compose up --build
```

Then open **http://localhost** in your browser. The API is reverse-proxied at `/api`.

Default ports:
- Frontend (nginx): `80`
- Backend (Spring Boot): `8081` (path prefix `/api`)
- PostgreSQL: `5432`

## Local development (without Docker)

### Backend

```bash
# Start Postgres locally (or via docker compose up postgres -d)
cd backend
./mvnw spring-boot:run
# or: mvn spring-boot:run
```

API will be live at `http://localhost:8081/api`. Default DB settings:
`jdbc:postgresql://localhost:5432/taskmanager` user `postgres` / `postgres`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Dev server runs on `http://localhost:5173` and proxies `/api` to the backend.

## API overview

All endpoints are under `/api`.

### Auth
- `POST /auth/signup` — create user; can join existing org via `organizationCode` or create new via `organizationName`
- `POST /auth/login` — returns JWT access + refresh
- `GET /auth/me` — current user

### Organizations
- `GET /organizations/lookup/{code}` — public; preview org for a code
- `GET /organizations/me` — current user's org
- `POST /organizations` — create org `{ name, description }`
- `POST /organizations/join/{code}` — join existing org by code
- `GET /organizations/members`
- `DELETE /organizations/members/{userId}` — owner only
- `POST /organizations/invitations` — `{ email }`
- `GET /organizations/invitations`
- `DELETE /organizations/invitations/{id}`
- `GET /organizations/invitations/token/{token}`
- `POST /organizations/invitations/token/{token}/accept`

### Tasks
- `GET /tasks` — paginated, current org
- `GET /tasks/mine` — assigned to me
- `GET /tasks/stats` — counts by status
- `GET /tasks/{id}`
- `POST /tasks`
- `PUT /tasks/{id}`
- `PATCH /tasks/{id}/assign/{assigneeId}`
- `PATCH /tasks/{id}/progress?value=0..100`
- `DELETE /tasks/{id}`
- `GET /tasks/{id}/comments`
- `POST /tasks/{id}/comments`
- `DELETE /tasks/comments/{commentId}` — author only

## Project structure

```
taskmanager/
├── backend/
│   ├── src/main/java/com/taskmanager/
│   │   ├── config/        # security + data seeding
│   │   ├── controller/    # REST controllers
│   │   ├── dto/           # request/response DTOs
│   │   ├── entity/        # JPA entities
│   │   ├── exception/     # global exception handling
│   │   ├── repository/    # JPA repositories
│   │   ├── security/      # JWT + Spring Security
│   │   └── service/       # business logic
│   ├── src/main/resources/application.yml
│   ├── pom.xml
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/           # axios + endpoint wrappers
│   │   ├── components/    # AppLayout, etc.
│   │   ├── contexts/      # AuthContext
│   │   ├── pages/         # Login, Register, Dashboard, Tasks, ...
│   │   ├── routes/        # ProtectedRoute
│   │   └── types/         # shared TS types
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## Production notes

1. **Replace the JWT secret** in `.env` — generate via `openssl rand -base64 64 | tr -d '\n'`.
2. Restrict `CORS_ALLOWED_ORIGINS` to your production domain.
3. Put nginx (frontend) behind TLS — terminate HTTPS at a reverse proxy or load balancer.
4. Use a managed Postgres or pin a backup strategy for the `postgres_data` volume.
5. Set `spring.jpa.hibernate.ddl-auto=validate` once schema stabilizes; manage migrations with Flyway/Liquibase.

## License

MIT
