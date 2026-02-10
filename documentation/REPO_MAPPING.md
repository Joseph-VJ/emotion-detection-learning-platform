# Repository Mapping Guide - EduQuest Project

## Quick Overview

This document maps the best GitHub repositories to specific folders in your monorepo structure. **Clone/Fork these repos and copy the specified files** to accelerate development.

## Project Structure

```
F:\college-project\aswin-project\
├── client/          # React Frontend (Vite) - 90% Complete
├── server/          # Node.js + Express Backend - ❌ MISSING
├── ai-service/      # Python + DeepFace AI Service - ❌ MISSING
└── REPO_MAPPING.md  # This file
```

---

## 1. Backend (server/)

### **Primary Repo**: [rtewari056/mern-stack-authentication-boilerplate](https://github.com/rtewari056/mern-stack-authentication-boilerplate)

**Clone Command:**
```bash
git clone https://github.com/rtewari056/mern-stack-authentication-boilerplate.git temp-backend
```

**Files to Copy to `server/`:**

| From Repo | To Your Project | Purpose |
|-----------|-----------------|---------|
| `models/User.js` | `server/models/User.js` | User schema with JWT |
| `routes/auth.js` | `server/routes/auth.js` | Login/register endpoints |
| `middleware/auth.js` | `server/middleware/auth.js` | JWT verification |
| `config/db.js` | `server/config/db.js` | MongoDB connection |
| `server.js` | `server/server.js` | Express app entry |

**Additional Schema (copy from [LearnHub](https://github.com/BoddepallyVenkatesh06/LearnHub-E-Learning-Platform)):**
- Add fields to User: `xp`, `level`, `streak`, `achievements`
- Create `server/models/Mission.js` - Course/mission schema
- Create `server/models/EngagementLog.js` - Emotion tracking

**Dependencies:**
```bash
cd server && npm install express mongoose jsonwebtoken bcryptjs cors dotenv
```

---

## 2. AI Service (ai-service/)

### **Primary Repo**: [serengil/deepface-api](https://github.com/serengil/deepface-api)

**Clone Command:**
```bash
git clone https://github.com/serengil/deepface-api.git temp-ai
```

**Files to Copy to `ai-service/`:**

| From Repo | To Your Project | Purpose |
|-----------|-----------------|---------|
| `api/app.py` | `ai-service/app.py` | Flask API base (MODIFY) |
| `requirements.txt` | `ai-service/requirements.txt` | Python deps |

**Critical Modifications to `app.py`:**
1. Change endpoint from file upload to **base64 image input**
2. Add endpoint: `POST /analyze`
3. Return format:
   ```json
   {
     "emotion": "fear",
     "confidence": 0.82,
     "score": 0.18
   }
   ```

**Emotion-to-Score Logic (copy from [manish-9245/Facial-Emotion-Recognition](https://github.com/manish-9245/Facial-Emotion-Recognition-using-OpenCV-and-Deepface)):**
```python
def emotion_to_score(emotion):
    scores = {
        'happy': 1.0, 'surprise': 0.8, 'neutral': 0.6,
        'sad': 0.3, 'fear': 0.2, 'angry': 0.2, 'disgust': 0.1
    }
    return scores.get(emotion, 0.5)
```

**Dependencies:**
```bash
cd ai-service && pip install flask flask-cors deepface opencv-python numpy
```

**⚠️ CRITICAL STEP:**
Run once WITH internet to download DeepFace weights:
```bash
python -c "from deepface import DeepFace; DeepFace.analyze('any_image.jpg')"
```

---

## 3. Frontend (client/)

### **Already 90% Complete!**

**Install Missing Packages:**
```bash
cd client && npm install react-webcam axios
```

### **Webcam Component**: [mozmorris/react-webcam](https://github.com/mozmorris/react-webcam)

**No need to clone** - just install via npm and reference examples:
- Docs: https://github.com/mozmorris/react-webcam
- Use: `screenshotFormat="image/jpeg"` + `screenshotQuality={0.7}`

**Integration in `client/src/components/WebcamCapture.jsx`:**
- Replace mock capture with real react-webcam component
- Capture frame every 5 seconds
- Send base64 to `http://localhost:5000/analyze`

---

## 4. Optional Enhancements

### **Real-time Communication** (Optional)
**Repo**: [miguelgrinberg/Flask-SocketIO](https://github.com/miguelgrinberg/Flask-SocketIO)
- Use if you want live emotion events without polling
- Install: `pip install flask-socketio` + `npm install socket.io-client`

### **Dashboard Charts**
**Repo**: [recharts/recharts](https://github.com/recharts/recharts)
- Install: `npm install recharts`
- Use for instructor analytics dashboard

### **UI Components**
Already using:
- ✅ **shadcn/ui** concepts (built into your project)
- ✅ **lucide-react** icons
- ✅ **Tailwind CSS** styling

---

## 3-Day Implementation Checklist

### Day 1: Backend
- [ ] Clone `rtewari056/mern-stack-authentication-boilerplate`
- [ ] Copy auth files to `server/`
- [ ] Add Mission and EngagementLog schemas
- [ ] Install deps: `npm install express mongoose jsonwebtoken bcryptjs cors dotenv`
- [ ] Test: `npm start` → should run on `:5001`

### Day 2: AI Service
- [ ] Clone `serengil/deepface-api`
- [ ] Copy and modify `app.py` for base64 input
- [ ] Add emotion-to-score mapping
- [ ] Install deps: `pip install flask flask-cors deepface opencv-python`
- [ ] ⚠️ Run once with internet to download weights
- [ ] Test: `python app.py` → should run on `:5000`

### Day 3: Frontend Integration
- [ ] `npm install react-webcam axios`
- [ ] Replace mock WebcamCapture with react-webcam
- [ ] Connect Classroom.jsx to AI service (`POST localhost:5000/analyze`)
- [ ] Connect Login to backend JWT
- [ ] Add video files to `client/public/lesson1.mp4`
- [ ] **Test with WiFi OFF** - verify all 3 services work on localhost

---

## Summary Table

| Service | Main Repo | Files to Copy | Time Saved |
|---------|-----------|---------------|------------|
| **Backend** | rtewari056/mern-stack-authentication-boilerplate | User.js, auth.js, middleware/ | ~6 hrs → 2 hrs |
| **AI Service** | serengil/deepface-api | app.py (modified) | ~8 hrs → 3 hrs |
| **Webcam** | mozmorris/react-webcam | npm install only | ~3 hrs → 30 min |
| **Emotion Logic** | manish-9245/Facial-Emotion-Recognition | emotion_to_score() function | ~2 hrs → 15 min |

**Total Time Saved**: ~18 hours → ~7 hours

---

## Quick Commands Reference

```bash
# Day 1 - Backend
git clone https://github.com/rtewari056/mern-stack-authentication-boilerplate.git temp-backend
mkdir server
cp -r temp-backend/models temp-backend/routes temp-backend/middleware temp-backend/config temp-backend/server.js server/
cd server && npm install express mongoose jsonwebtoken bcryptjs cors dotenv

# Day 2 - AI Service
git clone https://github.com/serengil/deepface-api.git temp-ai
mkdir ai-service
cp temp-ai/api/app.py temp-ai/requirements.txt ai-service/
cd ai-service && pip install flask flask-cors deepface opencv-python numpy
python -c "from deepface import DeepFace; DeepFace.analyze('test.jpg')"  # Download weights

# Day 3 - Frontend
cd client && npm install react-webcam axios
```

---

## Pro Tips for Demo Day

1. **Before review, run**: `python ai-service/app.py` to trigger weight download (ONCE with internet)
2. **Place video locally**: Put `lesson1.mp4` in `client/public/` (not YouTube links!)
3. **Offline test**: Turn WiFi OFF - all 3 terminals (`:5173`, `:5000`, `:5001`) must work on localhost
4. **All repos are offline-capable** after initial setup - perfect for exam environments

---

## Service Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   client/   │  HTTP   │   server/   │  HTTP   │ ai-service/ │
│  React App  │◄───────►│ Node/Express│◄───────►│Python/Flask │
│   :5173     │         │   :5001     │         │   :5000     │
└─────────────┘         └─────────────┘         └─────────────┘
                               │
                               ▼
                        ┌─────────────┐
                        │  MongoDB    │
                        │  :27017     │
                        └─────────────┘
```

---

*Created: 2026-02-02 | Target: Complete project in 3-4 days using proven repositories*
