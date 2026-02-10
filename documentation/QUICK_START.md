# 🚀 EduQuest - Quick Start Guide (SQLite Version)

## ✨ What's New?

**Your project is now 100% PORTABLE!** 🎉

- ✅ No MongoDB installation needed
- ✅ Single database file (`eduquest.db`)
- ✅ Perfect for college demos
- ✅ Just copy folder and run!

---

## 🎯 First Time Setup

### Step 1: Install Dependencies

```bash
# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ../client
npm install
```

### Step 2: Seed the Database

```bash
cd server
node seed.js
```

**Expected Output:**
```
✅ SQLite Database connected
✅ Database models synchronized
🗑️  Clearing existing data...
👤 Creating demo user...
✅ Demo user created: demo@eduquest.com
✅ Successfully seeded 10 missions
📊 Creating sample engagement logs...
✅ 2 engagement logs created

📝 Demo Credentials:
   Email: demo@eduquest.com
   Password: demo123
```

---

## 🏃 Running the Application

### Terminal 1: Start Backend Server

```bash
cd server
npm start
```

**Expected Output:**
```
✅ EduQuest Server running on PORT 5000
✅ SQLite Database connected: F:\college-project\aswin-project\server\eduquest.db
✅ Database models synchronized
```

### Terminal 2: Start Frontend

```bash
cd client
npm run dev
```

**Expected Output:**
```
VITE v7.3.1  ready in 364 ms

➜  Local:   http://localhost:5173/
```

### Step 3: Access Application

Open browser: **http://localhost:5173**

**Login Credentials:**
- Email: `demo@eduquest.com`
- Password: `demo123`

---

## 🎓 For College Demos

### Copying to USB Drive

1. **Copy entire project folder**
   ```
   aswin-project/
   ├── server/
   │   └── eduquest.db  ⭐ Contains all data!
   ├── client/
   └── ...
   ```

2. **On new computer:**
   ```bash
   # Install dependencies (one time)
   cd server && npm install
   cd ../client && npm install
   
   # Run application
   cd server && npm start      # Terminal 1
   cd client && npm run dev     # Terminal 2
   ```

3. **That's it!** No database setup needed!

---

## 🔄 Reset Demo Data

To start fresh before each demo:

```bash
cd server
node seed.js
```

This recreates:
- Demo user account
- 10 sample missions
- Sample engagement logs

---

## 🛠️ Services Overview

### Backend Server (Port 5000)
- **Purpose**: API server + Authentication + Database
- **URL**: http://localhost:5000
- **Tech**: Node.js + Express + SQLite + Sequelize
- **Database**: `server/eduquest.db` (auto-created)

### Frontend (Port 5173)
- **Purpose**: React UI
- **URL**: http://localhost:5173
- **Tech**: React 19 + Vite + Tailwind CSS

### AI Service (Port 5001) - OPTIONAL
- **Purpose**: Emotion detection via webcam
- **Status**: Requires Python 3.10/3.11 (not 3.13)
- **Note**: Can skip for basic demo

---

## 📦 What's Included

### Demo Data (After Seeding)

**1 Demo User:**
- Email: demo@eduquest.com
- Password: demo123
- Level: 1, XP: 0

**10 Missions:**
1. Introduction to Python (Beginner) - 500 XP
2. Functions and Modules (Beginner) - 750 XP
3. Object-Oriented Programming (Intermediate) - 1000 XP
4. Data Structures (Intermediate) - 850 XP
5. File Handling & I/O (Intermediate) - 600 XP
6. Error Handling (Beginner) - 500 XP
7. Algorithms: Sorting (Advanced) - 1500 XP
8. Web Development Basics (Beginner) - 600 XP
9. React Fundamentals (Advanced) - 1200 XP
10. Database Design (Intermediate) - 900 XP

---

## 🐛 Common Issues

### ❌ "Port 5000 already in use"

**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /F /PID <PID>

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### ❌ "Cannot find module 'sqlite3'"

**Solution:**
```bash
cd server
npm install
```

### ❌ "Database locked"

**Solution:**
```bash
# Stop all servers (Ctrl+C)
# Delete database and reseed
rm server/eduquest.db
node server/seed.js
```

### ❌ Frontend shows "Network Error"

**Check:**
1. Is backend running? (Terminal 1 should show SQLite connected)
2. Backend URL in `client/src/api.js` = `http://localhost:5000`
3. Try refreshing browser

---

## ✅ Health Check

### Verify Backend is Working

Open browser: **http://localhost:5000/health**

**Expected Response:**
```json
{
  "status": "OK",
  "service": "EduQuest API",
  "timestamp": "2025-01-..."
}
```

### Verify Frontend is Working

Open browser: **http://localhost:5174**

Should see EduQuest login page.

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgotPassword` - Password reset

### Missions
- `GET /api/missions` - Get all missions
- `GET /api/missions/:id` - Get single mission
- `GET /api/missions/subject/:subject` - Filter by subject

### Engagement
- `POST /api/engagement/log` - Log emotion data
- `GET /api/engagement/stats/:missionId` - Get emotion stats
- `GET /api/engagement/summary` - Get user summary

---

## 🎯 Testing the App

### Test 1: Registration
1. Click "Create Account"
2. Enter name, email, password
3. Should redirect to dashboard

### Test 2: Login
1. Email: `demo@eduquest.com`
2. Password: `demo123`
3. Should see dashboard with missions

### Test 3: View Missions
1. Dashboard shows list of 10 missions
2. Click on any mission to view details

### Test 4: Emotion Detection (if AI service running)
1. Allow webcam access
2. Start watching mission video
3. Emotion data logged to database

---

## 📁 Project Structure

```
aswin-project/
│
├── server/                          # Backend (Node.js + SQLite)
│   ├── config/
│   │   └── database.js              # Sequelize + SQLite config
│   ├── models/
│   │   ├── User.sequelize.js        # User model
│   │   ├── Mission.sequelize.js     # Mission model
│   │   └── EngagementLog.sequelize.js
│   ├── routes/                      # API routes
│   ├── controllers/                 # Business logic
│   ├── middleware/                  # Auth middleware
│   ├── eduquest.db                  # ⭐ SQLite database
│   ├── seed.js                      # Database seeding
│   ├── server.js                    # Main server
│   └── package.json
│
├── client/                          # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/              # React components
│   │   ├── pages/                   # Page components
│   │   ├── context/                 # React context
│   │   └── api.js                   # API client
│   └── package.json
│
├── ai-service/                      # AI Service (Python - Optional)
│   ├── app.py                       # Flask + DeepFace
│   └── requirements.txt
│
├── SQLITE_CONVERSION.md             # Detailed conversion guide
├── STARTUP.md                       # Full documentation
└── README.md                        # Project overview
```

---

## 🎨 Features Working

✅ **User Authentication**
- Registration with password hashing
- Login with JWT tokens
- Password reset functionality

✅ **Gamification**
- XP system (earn XP from missions)
- Level progression (1000 XP = 1 level)
- Streak tracking (daily login)

✅ **Mission System**
- 10 seeded missions
- Difficulty levels (Beginner/Intermediate/Advanced)
- Subject filtering
- Video lessons

✅ **Emotion Detection** (Optional - requires AI service)
- Real-time emotion tracking
- Engagement scoring
- Intervention triggers

✅ **Analytics**
- Engagement logs
- Emotion statistics
- User progress tracking

---

## 🚀 Deployment Notes

### For College Lab Computers

1. **No Administrator Rights Needed**
   - Node.js portable version works
   - SQLite requires no installation

2. **Offline Capable**
   - Database is local file
   - No internet required after dependencies installed

3. **Quick Setup**
   - Copy folder: 30 seconds
   - Install dependencies: 2-3 minutes
   - Ready to demo!

### For Permanent Setup

Consider:
- Installing Node.js globally
- Using PM2 for process management
- Setting up as Windows service

---

## 📞 Need Help?

### Check Logs

**Backend logs:**
- Terminal 1 output shows database connection
- Check for `✅ SQLite Database connected`

**Frontend logs:**
- Browser console (F12 → Console tab)
- Check for API connection errors

### Database Issues

**View database contents:**
```bash
# Install SQLite CLI (optional)
npm install -g sqlite3

# Open database
sqlite3 server/eduquest.db

# Query users
SELECT * FROM Users;

# Exit
.quit
```

---

## 🎯 Success Checklist

Before your demo, verify:

- [ ] Dependencies installed (`npm install` in both folders)
- [ ] Database seeded (`node seed.js` completed)
- [ ] Backend running (port 5000, SQLite connected)
- [ ] Frontend running (port 5174)
- [ ] Can access http://localhost:5174
- [ ] Can login with demo credentials
- [ ] Dashboard shows 10 missions
- [ ] Database file exists: `server/eduquest.db`

---

## 🎉 You're All Set!

Your EduQuest application is now:
- ✅ Fully portable
- ✅ No MongoDB required
- ✅ Single database file
- ✅ Perfect for demos
- ✅ Easy to distribute

**Start Demo:**
```bash
# Terminal 1
cd server && npm start

# Terminal 2  
cd client && npm run dev

# Browser
http://localhost:5174
```

**Login:**
- demo@eduquest.com
- demo123

---

**Happy Demonstrating! 🎓✨**
