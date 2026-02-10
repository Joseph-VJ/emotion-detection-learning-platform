# 🧪 TESTING CHECKLIST

Quick verification steps after integration.

---

## ✅ Pre-Test Setup

- [ ] Node.js installed
- [ ] npm dependencies installed (`cd client && npm install`)
- [ ] No pending git changes you want to save

---

## 🚀 Basic Functionality Test

### 1. Start Dev Server
```bash
cd client
npm run dev
```
**Expected**: Server starts on http://localhost:5173

### 2. Open App in Browser
**Expected**: No console errors on homepage

### 3. Navigate to Classroom Page
**Expected**: 
- Classroom loads without errors
- Video player visible
- Webcam preview visible in right panel

### 4. Check Webcam Permissions
**Expected**: Browser prompts for webcam access
**Action**: Click "Allow"

### 5. Verify Webcam Active
**Expected**: 
- ✅ See yourself in webcam panel
- ✅ Mode indicator visible (🧠/⚡/🎭)
- ✅ "NEURAL_LINK: ACTIVE" text visible

### 6. Check Console Logs
**Expected**: 
```
🎭 Emotion detected: {emotion: "neutral", confidence: 0.75, ...}
Mode: javascript/python/demo
```

---

## 🎭 Emotion Detection Test

### 7. Neutral Face (5 seconds)
**Expected**: 
- Emotion shows "neutral"
- Confidence > 50%
- Focus level stable

### 8. Happy Face / Smile (5 seconds)
**Expected**: 
- Emotion changes to "happy"
- Focus level increases (green)
- No warning banner

### 9. Sad/Confused Face (10 seconds)
**Expected**: 
- Emotion changes to "sad" or "fear"
- Focus level decreases (yellow/red)
- Console: "⚠️ Negative emotion detected"

### 10. Continue Sad Face (30 seconds total)
**Expected**: 
- Warning banner appears: "FOCUS CRITICAL"
- Timer counts down: 30...29...28...
- After 30s: NPC modal pops up
- Video pauses automatically

---

## 🔄 Mode Switching Test (Optional)

### 11. Switch to Demo Mode
**Action**: Click "DEMO" button in webcam panel
**Expected**: 
- Mode indicator changes to 🎭
- Emotions cycle automatically (every 5s)
- No webcam needed

### 12. Switch to JavaScript Mode
**Action**: Click "JAVASCRIPT" button
**Expected**: 
- Mode indicator changes to ⚡
- Pattern-based detection active
- Works even if Python service down

### 13. Switch to Python Mode (if service running)
**Action**: Click "PYTHON" button
**Expected**: 
- Mode indicator changes to 🧠
- Higher accuracy detection
- Requires Python service on port 5001

### 14. Switch to Auto Mode
**Action**: Click "AUTO" button
**Expected**: 
- System chooses best available mode
- Falls back gracefully if mode unavailable

---

## 🐍 Python Service Test (Optional)

### 15. Start Python Service
```bash
cd ai-service
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python download_weights.py  # One-time, downloads models
python app.py               # Starts on port 5001
```

### 16. Check Service Running
**Open**: http://localhost:5001/capabilities
**Expected**: JSON response with `{available: true, ...}`

### 17. Refresh Classroom Page
**Expected**: 
- Mode automatically switches to 🧠
- Console: "Python service available"
- Emotion detection more accurate

---

## ⚠️ Error Scenarios

### 18. Webcam Denied Permission
**Action**: Deny webcam access
**Expected**: 
- App doesn't crash
- Falls back to Demo mode
- Console warning shown

### 19. Python Service Stopped
**Action**: Stop Python service (Ctrl+C)
**Expected**: 
- Auto-fallback to JavaScript mode
- No app crash
- Detection continues working

### 20. Bad Network
**Action**: Disconnect internet
**Expected**: 
- App still works (100% offline)
- JavaScript/Demo modes work
- Only Python mode requires local service (not internet)

---

## 📊 Performance Check

### 21. Check Frame Rate
**Expected**: 
- Detection runs every 2-3 seconds
- Not every frame (would be laggy)
- Console timestamps show gaps

### 22. Check Memory Usage
**Open**: Browser Task Manager (Shift+Esc in Chrome)
**Expected**: 
- JavaScript mode: < 200MB RAM
- Python mode: < 300MB RAM
- Demo mode: < 100MB RAM

### 23. Check CPU Usage
**Expected**: 
- JavaScript mode: < 30% CPU
- Python mode: < 50% CPU
- Demo mode: < 10% CPU

---

## ✅ Success Criteria

**Integration is successful if:**

- [ ] Classroom page loads without errors
- [ ] Webcam shows live feed
- [ ] Emotions detected and displayed
- [ ] Warning system works (30s timer)
- [ ] NPC modal appears on intervention
- [ ] Video pauses during intervention
- [ ] Mode switching works
- [ ] Fallbacks work gracefully
- [ ] No console errors
- [ ] Performance acceptable (not laggy)

---

## 🐛 Common Issues

### "WebcamCaptureHybrid is not defined"
**Fix**: Check import in Classroom.jsx line 7
```jsx
import { WebcamCaptureHybrid } from '../components/video/WebcamCaptureHybrid';
```

### "Cannot read property 'pause' of null"
**Fix**: VideoPlayer ref issue - check forwardRef implementation

### "Module not found: jsEmotionDetection"
**Fix**: Check file exists at `client/src/utils/jsEmotionDetection.js`

### Webcam shows black screen
**Fix**: 
1. Check browser permissions
2. Try different browser
3. Check webcam not in use by other app

### Emotions stuck on "neutral"
**Fix**: 
1. Check face is visible and well-lit
2. Try switching to Demo mode to verify system works
3. Check console for errors

---

## 🎯 Quick Test (2 minutes)

If short on time, just do this:

1. `cd client && npm run dev`
2. Open Classroom page
3. Allow webcam
4. Wait 10 seconds
5. Check emotion displays update
6. Click "DEMO" button
7. Check emotions cycle automatically

If these work: ✅ **Integration successful!**

---

## 📞 Need Help?

If tests fail:

1. Check `INTEGRATION_COMPLETE.md` troubleshooting section
2. Check browser console for error messages
3. Verify all files modified correctly
4. Check backup file: `Classroom.jsx.backup`
5. Restore backup if needed: `Copy-Item Classroom.jsx.backup Classroom.jsx`

---

*Quick checklist for post-integration verification*
*Run these tests before demo day!*
