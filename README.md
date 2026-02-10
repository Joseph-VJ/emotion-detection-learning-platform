# EduQuest

An emotion-aware learning platform that watches how students feel during lessons and helps them when confused.

## What This Project Does

- Students watch video lessons
- Webcam tracks their emotions (confused, happy, focused, etc.)
- When a student looks confused, the video pauses and offers help
- Students earn points (XP) and level up as they learn

---

## How to Run (Super Simple)

### What You Need Installed
- **Node.js** (download from nodejs.org)
- **Python 3.10 or 3.11** (3.13 won't work)

### Step 1: Open 3 Terminals

You need 3 terminal windows open at the same time.

### Step 2: Backend (Terminal 1)
```bash
cd server
npm install
node seed.js
npm start
```
Keep this running. You should see: `Server running on port 5000`

### Step 3: Frontend (Terminal 2)
```bash
cd client
npm install
npm run dev
```
Keep this running. You should see a link like `http://localhost:5173`

### Step 4: AI Service (Terminal 3) - Optional
```bash
cd ai-service
pip install -r requirements.txt
python app.py
```
Keep this running. You should see: `Running on http://0.0.0.0:5001`

### Step 5: Open Browser
Go to: http://localhost:5173

**Login:**
- Email: `demo@eduquest.com`
- Password: `demo123`

---

## Demo Checklist

1. Login with demo account
2. Click on a mission (video lesson)
3. Allow webcam access
4. Watch the video - you'll see emotion tracking
5. Make a confused face - video will pause and offer help
6. Check your XP and level at the top
7. Browse the dashboard

---

## Something Broke?

### Port already in use (Windows)
```bash
taskkill /F /IM node.exe
taskkill /F /IM python.exe
```

### Database issues
```bash
cd server
node seed.js
```

### Python/DeepFace errors
- Make sure you're using Python 3.10 or 3.11 (NOT 3.13)
- Run: `pip install --upgrade deepface tf-keras`

---

## For More Details

Check the `documentation/` folder for:
- Full setup guides
- Troubleshooting
- Technical details
- Architecture diagrams

---

## College Demo Tips

- The database is a single file (`server/eduquest.db`)
- You can copy the entire project folder to a USB drive
- Everything works offline after first setup
- Perfect for classroom demos!

---

**Version:** 2.0.0
**Last Updated:** 2026
