# 🚀 EduQuest - Quick Start Guide

## Project Overview

Complete **Emotion-Aware Adaptive Learning Platform** with:
- ✅ **Frontend**: React (90% complete) - Port :5173
- ✅ **Backend**: Node.js + Express + SQLite - Port :5000  
- ✅ **AI Service**: Python + Flask + DeepFace - Port :5001

## 📁 Project Structure

```
aswin-project/
├── client/              # React Frontend
│   ├── src/
│   ├── package.json
│   └── ...
├── server/              # Node.js Backend [NEW!]
│   ├── config/
│   ├── middleware/
│   ├── models/          # User, Mission, EngagementLog
│   ├── routes/          # auth, missions, engagement
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── README.md
├── ai-service/          # Python AI Service [NEW!]
│   ├── app.py           # Emotion detection API
│   ├── requirements.txt
│   ├── download_weights.py
│   ├── .env.example
│   └── README.md
├── REPO_MAPPING.md      # Repository mapping guide
└── STARTUP.md           # This file
```

---

## 🎯 Quick Start (2 Steps)

### Step 1: Setup Environment (Optional)

The backend uses SQLite (no database installation needed). Optionally configure:

```bash
# Navigate to server directory
cd server

# Copy environment template (optional)
cp .env.example .env
```

**Note:** SQLite database file (`eduquest.db`) is created automatically on first run.

---

### Step 2: Start Backend Server

```bash
cd server

# Copy environment file
cp .env.example .env

# Start the server
npm run dev
```

✅ Server will run on `http://localhost:5000`

---

### Step 3: Start AI Service

```bash
cd ai-service

# Copy environment file  
cp .env.example .env

# Run the AI service
python app.py
```

✅ AI Service will run on `http://localhost:5001`

---

### Step 4: Start Frontend (Already Setup!)

```bash
cd client

# Install missing packages
npm install react-webcam axios

# Start development server
npm run dev
```

✅ Frontend will run on `http://localhost:5173`

---

## 🔧 Pre-Flight Checklist

### Before First Run

- [ ] Backend `.env` file created with JWT_SECRET
- [ ] Database seeded (`node seed.js` in server/)
- [ ] AI Service `.env` file created (optional)
- [ ] **⚠️ DeepFace weights downloaded** (run once with internet)

### Download DeepFace Weights (ONCE with Internet!)

```bash
cd ai-service
python download_weights.py

# Or test with the service (will auto-download):
python app.py
# Then send any test request
```

---

## 🌐 Service URLs

| Service | URL | Status Check |
|---------|-----|--------------|
| Frontend | http://localhost:5173 | Open in browser |
| Backend | http://localhost:5000 | `GET /health` |
| AI Service | http://localhost:5001 | `GET /health` |

---

## 🧪 Testing the Setup

### Test Backend
```bash
curl http://localhost:5000/health
```
Expected: `{"status": "OK", "service": "EduQuest API"}`

### Test AI Service
```bash
curl http://localhost:5001/health
```
Expected: `{"status": "OK", "service": "EduQuest AI"}`

### Test Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

---

## 🎮 Workflow Demo

1. **Register/Login** → Frontend sends to Backend (`:5001`)
2. **Dashboard** → Loads missions from Backend
3. **Start Mission** → Opens Classroom with Video + Webcam
4. **Webcam Capture** → Sends frames to AI Service (`:5000`)
5. **Emotion Detected** → Returns emotion + score
6. **UI Updates** → Focus bar, NPC modal, XP rewards
7. **Log Data** → Saves engagement to Backend

---

## ⚠️ Important Notes

### Offline Operation
- ✅ All services work 100% offline after initial setup
- ✅ DeepFace weights cached in `~/.deepface/weights/`
- ✅ No cloud APIs required
- ✅ Perfect for exam/demo environments

### Common Issues

**"Database file not found"**
```bash
# Create database by seeding
cd server
node seed.js
```

**"Port already in use"**
```bash
# Kill processes on ports
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**"DeepFace not found"**
```bash
cd ai-service
pip install deepface
```

**"CORS error"**
- Backend CORS configured for `:5173`
- Make sure frontend running on correct port

---

## 📊 Complete API Reference

### Backend API (:5001)

**Auth:**
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login

**Missions:**
- `GET /api/missions` - List all
- `GET /api/missions/:id` - Get one
- `GET /api/missions/subject/:subject` - Filter by subject

**Engagement:**
- `POST /api/engagement/log` - Log emotion
- `GET /api/engagement/mission/:id` - Get logs
- `GET /api/engagement/stats/:id` - Get stats

### AI Service API (:5000)

**Emotion Detection:**
- `POST /analyze` - Analyze single image
  ```json
  {
    "image": "data:image/jpeg;base64,..."
  }
  ```
- `POST /analyze-batch` - Analyze multiple
- `GET /health` - Health check

---

## 🎓 Demo Day Checklist

Before your review:

- [ ] All 3 terminals running without errors
- [ ] Database seeded and working
- [ ] Can register/login a test user
- [ ] Can view mission dashboard
- [ ] Webcam permission granted in browser
- [ ] Sample video `lesson1.mp4` in `client/public/`
- [ ] **WiFi turned OFF** - verify everything still works
- [ ] DeepFace weights already downloaded

---

## 🆘 Emergency Commands

**Restart everything:**
```bash
# Kill all node and python processes
taskkill /F /IM node.exe
taskkill /F /IM python.exe

# Restart in order:
# 1. cd server && npm start
# 2. cd ai-service && python app.py
# 3. cd client && npm run dev
```

**Reset Database:**
```bash
cd server
node seed.js  # Recreates database with demo data
```

---

## 📝 Next Steps

After startup, you'll need to:

1. **Create sample missions** in database
2. **Add a video file** to `client/public/lesson1.mp4`
3. **Connect frontend** to real APIs (instead of mock data)
4. **Test emotion detection** end-to-end

---

## 💡 Pro Tips

- Use `npm run dev` for backend (auto-restarts on changes)
- Use browser DevTools Network tab to debug API calls
- Check terminal logs for detailed error messages
- Keep all 3 terminal windows visible during development

---

**Ready to launch?** Start with Step 1 above! 🚀

Created: 2026-02-02 | Services: Backend ✅ AI Service ✅ Frontend ✅
