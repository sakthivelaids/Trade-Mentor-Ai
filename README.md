# TradeMentor AI

AI-powered vocational apprenticeship platform for industrial trades — electricians, plumbers, HVAC technicians, welders, mechanics, and maintenance technicians.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion, React Query, Three.js |
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Database | PostgreSQL 16 |
| AI | OpenAI API (gpt-4o-mini, token-efficient) |
| Deployment | Docker, Docker Compose, Nginx |

## Features

- **JWT Authentication** — Register, login, refresh tokens, forgot/reset password, email verification
- **5 AI Agents** — Task Assignment, Skill Analysis, Drill Generation, Chatbot, Certification
- **Dashboard** — XP, skills radar, projects, drills, certifications, activity feed
- **Project Management** — CRUD + AI-generated projects
- **AI Drills** — Cached troubleshooting scenarios with XP rewards
- **Field Logs** — Daily work logging with AI feedback
- **Skill Tracking** — 9 skills with progress bars, radar charts, leaderboard
- **Hardware Lab** — Interactive 3D models (Three.js) with fault simulation
- **AI Chatbot** — Voice input/output, multilingual, streaming-ready
- **Certifications** — XP-based badge system
- **Multilingual** — English, Tamil, Hindi, Spanish, French, Arabic

## Quick Start

### Prerequisites
- Docker & Docker Compose
- OpenAI API key

### 1. Clone and configure

```bash
cp .env.example .env
# Edit .env — set OPENAI_API_KEY and change passwords
```

### 2. Deploy with Docker

```bash
docker-compose up --build -d
```

App available at: **http://localhost**  
API available at: **http://localhost/api**

### 3. Local development

**Backend:**
```bash
cd backend
# Start PostgreSQL first (or use docker-compose up postgres -d)
mvn spring-boot:run
# Runs on http://localhost:8080
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key (required) | — |
| `OPENAI_MODEL` | Model to use | `gpt-4o-mini` |
| `POSTGRES_PASSWORD` | Database password | `tradementor123` |
| `JWT_SECRET` | JWT signing secret (change in prod) | built-in |
| `MAIL_USERNAME` | SMTP email for notifications | — |
| `MAIL_PASSWORD` | SMTP app password | — |
| `FRONTEND_URL` | Frontend URL for email links | `http://localhost` |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Invalidate refresh token |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset with token |
| GET | `/api/auth/verify-email?token=` | Verify email |
| GET | `/api/auth/me` | Current user info |

### Core
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Aggregated user dashboard data |
| GET/POST/PUT/DELETE | `/api/projects` | Project CRUD |
| POST | `/api/projects/ai-generate` | AI-generated project |
| GET | `/api/drills/new` | Get new drill (cached templates) |
| POST | `/api/drills/{id}/complete` | Submit drill answer |
| GET/POST/PUT/DELETE | `/api/field-logs` | Field log CRUD |
| GET | `/api/field-logs/ai-feedback` | AI analysis of logs |
| GET | `/api/skills` | User skill scores |
| GET | `/api/certifications` | User certifications |
| GET | `/api/leaderboard` | Global leaderboard |
| POST | `/api/chatbot/message` | AI chatbot message |

## Database Schema

```
users ──────────────────────────────────────────────────────────
  id, email, password_hash, first_name, last_name, role,
  trade_category, preferred_language, email_verified,
  verification_token, reset_token, refresh_token

projects ───────────────────────────────────────────────────────
  id, user_id → users, trade_category, title, description,
  difficulty, status, required_tools[], safety_checklist[],
  estimated_duration_hours, completion_percentage, ai_notes,
  xp_reward, due_date, completed_at

field_logs ─────────────────────────────────────────────────────
  id, user_id → users, project_id → projects, work_date,
  work_notes, hours_worked, mistakes, tools_used[],
  safety_observations, photo_urls[], completion_status, ai_feedback

ai_drills ──────────────────────────────────────────────────────
  id, user_id → users, trade_category, scenario_title,
  scenario_description, symptoms[], options (jsonb),
  correct_answer, explanation, safety_notes, difficulty,
  xp_reward, is_template, completed, score, xp_earned

skills ─────────────────────────────────────────────────────────
  id, user_id → users, skill_name (unique per user),
  score, xp, level, progress_percentage

certifications ─────────────────────────────────────────────────
  id, user_id → users, certification_name, description,
  badge_icon, awarded_date, status, required_xp

xp_history ─────────────────────────────────────────────────────
  id, user_id → users, action, xp_gained, source_type, source_id

leaderboard ────────────────────────────────────────────────────
  id, user_id → users (unique), total_xp, rank,
  drills_completed, projects_completed, certifications_earned
```

## AI Token Efficiency

- **Drill templates** cached in DB — reused across users, no API call needed
- **Prompt templates** with variable injection — no full prompt generation per request
- **Conversation history** limited to last 6 messages for chatbot
- **Caffeine cache** for AI responses (1 hour TTL)
- **Batch-friendly** — same trade+difficulty drill served to multiple users from cache
- **gpt-4o-mini** by default — 10x cheaper than GPT-4 with sufficient quality for trade content

## Project Structure

```
tradementor/
├── backend/
│   ├── src/main/java/com/tradementor/
│   │   ├── TradeMentorApplication.java
│   │   ├── ai/                    # 5 AI agent services
│   │   ├── config/                # Security, OpenAI, Cache
│   │   ├── controller/            # REST controllers
│   │   ├── dto/                   # Data transfer objects
│   │   ├── exception/             # Global error handling
│   │   ├── model/                 # JPA entities
│   │   ├── repository/            # Spring Data repositories
│   │   ├── security/              # JWT filter & provider
│   │   └── service/               # Business logic
│   └── src/main/resources/
│       ├── application.yml
│       └── db/migration/          # Flyway SQL migrations
├── frontend/
│   └── src/
│       ├── api/                   # Axios client + endpoints
│       ├── components/            # Layout, UI components
│       ├── pages/                 # All page components
│       ├── store/                 # Zustand auth store
│       └── i18n.js                # 6-language translations
├── docker-compose.yml
├── .env.example
└── README.md
```

## Supported Languages

English · தமிழ் (Tamil) · हिंदी (Hindi) · Español · Français · العربية

## License

MIT
#***REMOVED*** ***REMOVED***T***REMOVED***r***REMOVED***a***REMOVED***d***REMOVED***e***REMOVED***-***REMOVED***M***REMOVED***e***REMOVED***n***REMOVED***t***REMOVED***o***REMOVED***r***REMOVED***-***REMOVED***A***REMOVED***i***REMOVED******REMOVED***
***REMOVED***