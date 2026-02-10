# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**EduQuest** is an emotion-aware adaptive learning platform combining a full-stack web application with AI-powered facial emotion recognition. Students watch video lessons while the system monitors their emotional state through webcam capture, triggering adaptive interventions when confusion is detected.

**Key Design Decision**: This is a **portable, offline-first college project**. The database is a single SQLite file (`server/eduquest.db`) that can be copied to USB drives for demos—no MongoDB installation required.

---

## Development Commands

### Backend (Node.js + Express + SQLite)
```bash
cd server
npm install           # Install dependencies
node seed.js          # Seed database with demo data (10 missions, 1 user)
npm start             # Start server on port 5000
```

### Frontend (React 19 + Vite + Tailwind)
```bash
cd client
npm install           # Install dependencies
npm run dev           # Start dev server on port 5173
npm run build         # Production build
npm run lint          # Run ESLint
```

### AI Service (Python + Flask + DeepFace) - Optional
```bash
cd ai-service
pip install -r requirements.txt   # Install Python dependencies
python app.py                     # Start AI service on port 5001
```

**Note**: The AI service requires Python 3.10/3.11. Python 3.13 is NOT compatible with DeepFace/TensorFlow.

### Reset Demo Data
```bash
cd server
node seed.js    # Recreates database with fresh demo data
```

Demo credentials: `demo@eduquest.com` / `demo123`

---

## Architecture

### Three-Service Architecture
```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   React     │─────▶│   Express   │─────▶│    SQLite   │
│  (Frontend) │      │  (Backend)  │      │  (Database) │
│   Port 5173 │      │   Port 5000 │      │    .db file │
└──────┬──────┘      └─────────────┘      └─────────────┘
       │
       │ (Webcam frames)
       ▼
┌─────────────┐
│  Flask API  │
│   (DeepFace)│  Optional - emotion detection
│   Port 5001 │
└─────────────┘
```

### Data Flow (Emotion Detection)
1. React captures webcam frame every 5 seconds via `react-webcam`
2. Frame sent to Python AI service (port 5001) as base64
3. DeepFace analyzes emotions (happy, sad, angry, fear, surprise, neutral, disgust)
4. Engagement score calculated: happy (1.0), neutral (0.6), sad/fear (0.2-0.3), angry/disgust (0.1-0.2)
5. If score < threshold for 2+ consecutive cycles → intervention triggered
6. React pauses video, shows modal: "You seem confused. Rewind 30s or Continue?"
7. All events logged to SQLite via Express backend

---

## Database Schema (SQLite + Sequelize)

### Users Table
- `id`, `name`, `email`, `password` (bcrypt hashed)
- Gamification: `xp`, `level`, `streak`
- Progress: `totalWatchTime`, `missionsCompleted`
- Profile: `profilePicture`, `achievements` (JSON), `role` (student/admin)

### Missions Table
- Video lessons with `title`, `description`, `subject`, `difficulty`, `xpReward`
- Prerequisites: `prerequisites` (JSON array)
- Video: `videoUrl`, `thumbnailUrl`
- Ordering: `orderIndex`

### EngagementLogs Table
- Emotion detection results: `emotion`, `score`, `confidence`
- Timestamps: `timestamp`
- Relations: `userId`, `missionId`

---

## Key File Locations

### Backend Structure
- `server.js` - Main Express server entry point
- `config/database.js` - Sequelize + SQLite configuration
- `models/` - Sequelize models (User, Mission, EngagementLog)
- `routes/` - API route definitions
- `controllers/` - Business logic handlers
- `middleware/` - Auth middleware (JWT verification)
- `seed.js` - Database seeding script

### Frontend Structure
- `src/api.js` - Axios API client (base URL: `http://localhost:5000`)
- `src/context/GameContext.jsx` - Gamification state (XP, level, streak)
- `src/components/video/` - VideoPlayer, WebcamCapture components
- `src/components/game/` - Gamification UI (XP bar, badges)
- `src/pages/` - Page components (Login, Dashboard, Classroom)

### AI Service
- `app.py` - Flask application with `/analyze-emotion` endpoint
- `requirements.txt` - Python dependencies (DeepFace, OpenCV, TensorFlow)

---

## Gamification System

**XP Mechanics**: 1000 XP = 1 level up
- Mission rewards range from 500-1500 XP
- Streak tracked by daily login
- Achievements stored as JSON array

**UI Pattern**: 70% clean app shell / 30% game layer for students; 90% clean / 10% game for admin views (per [2026-02-02-ui-ux-plan.md](plans/2026-02-02-ui-ux-plan.md))

---

## College Project Considerations

### Portability
- **Database is a single file**: `server/eduquest.db`
- **Copy entire folder to USB** - runs on any machine with Node.js installed
- **No cloud services** - fully offline after initial dependency installation

### Demo Preparation
1. Run `node seed.js` to reset database
2. Start all three services (backend, frontend, AI optional)
3. Test login with demo credentials
4. Verify 10 missions appear on dashboard

### First-Time DeepFace Setup
Run the Python service **once with internet** to download model weights (`.h5` files). After that, it works 100% offline.

---

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login, returns JWT token
- `POST /api/auth/forgotPassword` - Password reset

### Missions
- `GET /api/missions` - Get all missions
- `GET /api/missions/:id` - Get single mission
- `GET /api/missions/subject/:subject` - Filter by subject

### Engagement
- `POST /api/engagement/log` - Log emotion data
- `GET /api/engagement/stats/:missionId` - Get emotion stats for a mission
- `GET /api/engagement/summary` - Get user engagement summary

### Health Check
- `GET /health` - Server health status

---

## Common Issues

- **Port 5000 in use**: Kill process or change port in `server.js`
- **Database locked**: Stop server, delete `eduquest.db`, run `seed.js`
- **DeepFace import errors**: Use Python 3.10/3.11, NOT 3.13
- **CORS errors**: Ensure CORS enabled in both Express and Flask
- **Frontend network error**: Check backend is running on port 5000

---

## UI/UX Design Reference

See [2026-02-02-ui-ux-plan.md](plans/2026-02-02-ui-ux-plan.md) for:
- Role-based routing (single login, student/admin dashboards)
- Screen-by-screen layout specifications
- Gamification layer details
- Accessibility requirements (WCAG AA, reduced motion)
- Responsive breakpoints


Claude Code Rules:
1. First think through the problem, read the codebase for relevant files, and write a plan to tasks/todo.md.
2. The plan should have a list of todo items that you can check off as you complete them
3. Before you begin working, check in with me and I will verify the plan.
4. Then, begin working on the todo items, marking them as complete as you go.
5. Please every step of the way just give me a high level explanation of what changes you made
6. Make every task and code change you do as simple as possible. We want to avoid making any massive or complex changes. Every change should impact as little code as possible. Everything is about simplicity.
7. Finally, add a review section to the todo.md file with a summary of the changes you made and any other relevant information.
8. DO NOT BE LAZY. NEVER BE LAZY. IF THERE IS A BUG FIND THE ROOT CAUSE AND FIX IT. NO TEMPORARY FIXES. YOU ARE A SENIOR DEVELOPER. NEVER BE LAZY
9. MAKE ALL FIXES AND CODE CHANGES AS SIMPLE AS HUMANLY POSSIBLE. THEY SHOULD ONLY IMPACT NECESSARY CODE RELEVANT TO THE TASK AND NOTHING ELSE. IT SHOULD IMPACT AS LITTLE CODE AS POSSIBLE. YOUR GOAL IS TO NOT INTRODUCE ANY BUGS. IT'S ALL ABOUT SIMPLICITY


CRITICAL: When debugging, you MUST trace through the ENTIRE code flow step by step. No assumptions. No shortcuts.