# 🎓 EduQuest - Emotion-Aware Adaptive Learning Platform

> A full-stack emotion-detection learning platform that adapts to student engagement in real-time using AI-powered facial recognition.

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-LTS-green.svg)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.10+-yellow.svg)](https://python.org/)
[![SQLite](https://img.shields.io/badge/SQLite-Portable-lightgrey.svg)](https://sqlite.org/)

---

## 🚀 Quick Start (5 Minutes)

### 1. Install Dependencies
```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install

# AI Service (Optional)
cd ../ai-service && pip install -r requirements.txt
```

### 2. Setup Database
```bash
cd server
cp .env.example .env  # Edit JWT_SECRET
node seed.js          # Creates demo data
```

### 3. Run Application
```bash
# Terminal 1 - Backend (Port 5000)
cd server && npm start

# Terminal 2 - Frontend (Port 5173)
cd client && npm run dev

# Terminal 3 - AI Service (Port 5001, Optional)
cd ai-service && python app.py
```

### 4. Access
- **URL:** http://localhost:5173
- **Demo Login:** demo@eduquest.com / demo123

📖 **Full guide:** [QUICK_START.md](QUICK_START.md)

---

## 📚 Documentation

### 🎯 Essential Guides (Start Here)

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **[QUICK_START.md](QUICK_START.md)** | Fastest way to run the project | First-time setup ⭐ |
| **[STARTUP.md](STARTUP.md)** | Detailed startup with troubleshooting | Having issues? |
| **[CLAUDE.md](CLAUDE.md)** | AI assistant guidance | Working with code |

### 🔧 Technical Details

| Document | Purpose |
|----------|---------|
| [SQLITE_CONVERSION.md](SQLITE_CONVERSION.md) | Database architecture & portability |
| [project-details.md](project-details.md) | Original project plan & architecture |
| [REPO_MAPPING.md](REPO_MAPPING.md) | GitHub repositories used |

### 📋 Recent Changes

| Document | Purpose |
|----------|---------|
| [DOCUMENTATION_CLEANUP_SUMMARY.md](DOCUMENTATION_CLEANUP_SUMMARY.md) | Latest cleanup (Feb 3, 2026) |
| [DOCUMENTATION_FIXES.md](DOCUMENTATION_FIXES.md) | Port & database fixes |

### 📁 Specialized Topics ([docs/](docs/))

| Document | Purpose |
|----------|---------|
| [HIGH_ACCURACY_MODELS.md](docs/HIGH_ACCURACY_MODELS.md) | ML model comparison |
| [FRONTEND_DESIGN.md](docs/FRONTEND_DESIGN.md) | UI/UX design decisions |
| [ML_MODEL_LOCATION.md](docs/ML_MODEL_LOCATION.md) | Model file locations |
| [FINAL_MODEL_RECOMMENDATION.md](docs/FINAL_MODEL_RECOMMENDATION.md) | AI model recommendations |
| [session-summary.md](docs/session-summary.md) | Development session notes |

### 🗄️ Historical ([docs/archive/](docs/archive/))

Archived verification reports and historical documentation for reference.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│  Frontend (React + Vite)                        │
│  http://localhost:5173                          │
│  • Webcam capture every 5s                      │
│  • Video player with adaptive controls          │
│  • Gamification UI (XP, levels, achievements)   │
└────────────┬────────────────────────────────────┘
             │
             ├──► Backend API (Node.js + Express)
             │    http://localhost:5000
             │    • Authentication (JWT)
             │    • Mission management
             │    • Engagement logging
             │    • SQLite database (eduquest.db)
             │
             └──► AI Service (Python + Flask)
                  http://localhost:5001
                  • Emotion detection (DeepFace)
                  • Real-time facial analysis
                  • Engagement scoring
```

---

## ✨ Key Features

### 🎮 Gamification
- XP & Leveling system
- Daily challenges & achievements
- Virtual rewards shop
- Streak tracking

### 🧠 AI-Powered Adaptation
- Real-time emotion detection
- Automatic intervention when confused
- Engagement scoring
- Learning analytics

### 📊 Learning Management
- Video-based lessons
- Progress tracking
- Personal analytics
- Learning journal

### 👥 Social Features
- Friend system
- Leaderboards
- Clan/guild support
- Messaging

---

## 🧭 Role Expansion (Customer, Creator, Admin)

EduQuest now includes an expanded role-driven workflow with dedicated navigation, APIs, and persistence models.

### Customer Pages
- `learning-plan`
- `session-replay`
- `revision-lab`
- `study-rooms`
- `certificates`

### Creator Pages
- `creator-application`
- `creator-application-status`
- `creator-builder`
- `creator-submissions`
- `creator-feedback`

### Admin Pages
- `admin-users`
- `admin-creator-apps`
- `admin-review-queue`
- `admin-moderation`
- `admin-events`

### Role Access Rules
- `customer` can access customer pages and creator onboarding (`creator-application`, `creator-application-status`).
- `creator` can access creator pages and cannot access `admin-*`.
- `admin` can access all modules.
- Suspended users are blocked by middleware and receive `403`.

### New API Route Groups
- `/api/customer/*`
  - learning plans, session replay, revision lab, study rooms, certificates
- `/api/creator/*`
  - creator application, mission submission workflow, feedback/resubmission
- `/api/admin/*`
  - users, creator application review, mission review queue, moderation, events, reports

For endpoint-level details, see:
- `server/routes/customer.js`
- `server/routes/creator.js`
- `server/routes/admin.js`

---

## 🛠️ Tech Stack

| Layer | Technology | Port |
|-------|------------|------|
| **Frontend** | React 19, Vite, Tailwind CSS | 5173 |
| **Backend** | Node.js, Express, Sequelize | 5000 |
| **Database** | SQLite (eduquest.db) | - |
| **AI Service** | Python, Flask, DeepFace | 5001 |
| **Authentication** | JWT | - |

---

## 📦 Project Structure

```
aswin-project/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context providers
│   │   └── hooks/       # Custom React hooks
│   └── public/          # Static assets
│
├── server/              # Node.js backend
│   ├── config/          # Database configuration
│   ├── controllers/     # Business logic
│   ├── models/          # Sequelize models
│   ├── routes/          # API endpoints
│   ├── middleware/      # Express middleware
│   └── eduquest.db      # SQLite database
│
├── ai-service/          # Python AI service
│   ├── app.py           # Flask application
│   └── models/          # ML model files
│
└── docs/                # Documentation
    ├── archive/         # Historical docs
    └── *.md            # Specialized guides
```

---

## 🧪 Testing

```bash
# Test Backend
curl http://localhost:5000/health
# Expected: {"status": "OK", "service": "EduQuest API"}

# Test AI Service
curl http://localhost:5001/health
# Expected: {"status": "OK", "service": "EduQuest AI"}

# Test Database
cd server && sqlite3 eduquest.db "SELECT COUNT(*) FROM Users;"
```

---

## 🚨 Troubleshooting

### Port Already in Use
```bash
# Windows
taskkill /F /IM node.exe
taskkill /F /IM python.exe

# Linux/Mac
lsof -ti:5000 | xargs kill -9
lsof -ti:5001 | xargs kill -9
```

### Database Issues
```bash
cd server
node seed.js  # Recreate database with demo data
```

### DeepFace Not Working
```bash
cd ai-service
pip install --upgrade deepface tf-keras
python app.py  # Will download models on first run
```

**More help:** [STARTUP.md - Troubleshooting Section](STARTUP.md#common-issues)

---

## 🎯 For College Demos

### Portability
- ✅ Single SQLite file database
- ✅ No internet required (after setup)
- ✅ Copy entire folder to USB
- ✅ Run on any computer with Node.js & Python

### Demo Script (5 minutes)
1. Start all 3 services
2. Login with demo account
3. Start a mission (video lesson)
4. Allow webcam access
5. Show emotion detection (green indicator)
6. Make confused face → auto-pause & intervention
7. Show XP/leveling system
8. Show analytics dashboard

**Full demo guide:** [STARTUP.md - Demo Day Checklist](STARTUP.md#demo-day-checklist)

---

## 📜 License

This project is for educational purposes as part of a college final year project.

---

## 👥 Contributors

- **Vijay Joseph R.** - Full-stack development
- **Team EduQuest** - Design & testing

---

## 📞 Support

- 📧 Issues: Create an issue in the repository
- 📖 Documentation: See [docs/](docs/) folder
- 🤖 AI Help: [CLAUDE.md](CLAUDE.md) for AI assistant guidance

---

**Last Updated:** February 3, 2026  
**Version:** 2.0.0 (SQLite Portable Edition)
