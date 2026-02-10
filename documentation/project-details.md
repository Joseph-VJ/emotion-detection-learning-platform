This is a solid decision, Vijay. Choosing the **Offline + Python (DeepFace) + Local SQLite** stack is the "Gold Standard" for college reviews because it demonstrates full-stack complexity (Frontend + Backend + AI) with portability - the entire database is a single file you can copy to any USB drive.

Here is the complete **Master Implementation Plan (MD File)** tailored exactly to these choices. You can save this as `IMPLEMENTATION_PLAN.md` in your project folder.

---

# 📘 Local Offline Project Plan: Emotion-Aware Adaptive Learning Platform

**Developer:** Vijay Joseph R.
**Stack:** React + Node.js + SQLite + Python AI Microservice
**Mode:** Fully Offline (Localhost)
**Goal:** Zeroth Review & Final Demo Success
**Primary Use Case:** Asynchronous Learning (Self-paced video courses with automated intervention)

---

## 1. System Architecture (The "Three-Terminal" Setup)

To make this work offline, you will run three separate local servers. They will talk to each other on your laptop.

| Service | Technology | Port | Purpose |
| --- | --- | --- | --- |
| **Frontend** | React (Vite) | `localhost:5173` | The UI the user sees. Captures webcam & plays video. |
| **Backend** | Node.js (Express) | `localhost:5000` | Traffic controller. Handles Login, saves data to SQLite. |
| **AI Service** | Python (Flask) | `localhost:5001` | The Brain. Receives images, detects emotion, returns score. |
| **Database** | SQLite | N/A | Stores user profiles and engagement logs in eduquest.db file. |

### 🔄 The Offline Data Flow

1. **React** captures a webcam frame (every 5 seconds).
2. **React** sends the image to **Python (5001)**.
3. **Python** processes it with `DeepFace` (offline mode) and returns: `{"emotion": "fear", "score": 0.2}`.
4. **React** checks the score.
* *If Score < Threshold:* React pauses the video player and shows the Alert Modal ("You seem confused...").
* *If Normal:* React sends the data to **Node (5000)** to save in SQLite for the instructor dashboard.



---

## 2. Prerequisites (Install Before Coding)

Since we have no cloud, ensure these are installed on your machine:

1. **Node.js (LTS Version):** For running the backend and React.
2. **Python 3.10+:** For the AI service.
3. **SQLite:** Built into Node.js (no installation needed).
4. **DB Browser for SQLite (Optional):** A GUI to see your data (easier for showing examiners).
5. **Postman:** To test your APIs before building the UI.

---

## 3. Folder Structure (Monorepo)

Create a single folder named `emotion-learning-platform`. Inside, create three folders:

```text
emotion-learning-platform/
├── server/             # Node.js Backend
│   ├── models/         # Sequelize Models (SQLite)
│   ├── routes/         # API Routes
│   └── index.js        # Main Server Entry
├── client/             # React Frontend
│   ├── src/
│   │   ├── components/ # VideoPlayer, WebcamCapture
│   │   └── pages/      # Login, Dashboard
│   └── public/         # Put your .mp4 video files here!
└── ai-service/         # Python Flask Service
    ├── app.py          # Main Flask Entry
    └── requirements.txt

```

---

## 4. Step-by-Step Implementation Roadmap

### Phase 1: The "Skeleton" (Day 1-2)

*Goal: Get all 3 terminals running with "Hello World".*

* **Task 1.1:** Initialize Node server (`npm init`). Install `express`, `sequelize`, `sqlite3`, `cors`. Create a simple `/health` route.
* **Task 1.2:** Initialize React app (`npm create vite@latest`). Install `axios`.
* **Task 1.3:** Initialize Python (`pip install flask flask-cors deepface tf-keras`).
* *Critical Note:* Run DeepFace **once** with internet to download the weights (`.h5` files). After that, it works 100% offline.



### Phase 2: The Database & Auth (Day 3-4)

*Goal: Vijay can login and see his name in DB Browser for SQLite (or query eduquest.db).*

* **Task 2.1:** Connect Node to SQLite (`./eduquest.db` file in server folder).
* **Task 2.2:** Create User Schema (Name, Email, Password).
* **Task 2.3:** Create Login/Register API.
* **Task 2.4:** Build Login Screen in React.

### Phase 3: The "Brain" & Video (Day 5-7)

*Goal: Video plays, and Python prints "Happy" or "Confused" in the terminal.*

* **Task 3.1 (Frontend):** Build `VideoPlayer.jsx`. Put a sample video (e.g., `lesson1.mp4`) in `client/public`.
* **Task 3.2 (Frontend):** Add `react-webcam`. Capture a screenshot every 5 seconds.
* **Task 3.3 (AI):** Write Flask code to accept Base64 image strings. Use `DeepFace.analyze(img_path, actions=['emotion'])`.
* **Task 3.4 (Integration):** React sends frame -> Flask. Flask returns emotion. Console log the result.

### Phase 4: The Logic & Dashboard (Day 8-9)

*Goal: The "Adaptive" part.*

* **Task 4.1: Adaptive Logic (Supportive Pause):** In React, implement the intervention handler:
    - If `emotion` is "fear" (confused) or "sad" (disengaged) for 2 consecutive cycles:
        - `videoRef.current.pause()`
        - Display a modal: "You seem to be having trouble. Would you like to **Rewind 30s** or **Continue**?"
    - Log this event to SQLite with the timestamp and specific emotion.

* **Task 4.2: Instructor Dashboard (Summary Table):** Create a dashboard view for instructors:
    - Display a summary table listing: Student Name, Video Title, and Total Confusion Alerts triggered.
    - Add a "View Logs" button for each student to see the specific timestamps and emotions encountered.
    - Fetch this data from the SQLite `EngagementLogs` table.

---

## 5. "Exam-Ready" Verification Checklist

Before your Zeroth Review or Final Demo, check these boxes:

* [ ] **WiFi Disconnected:** Turn off your internet. Does the app still load? (Yes, because it's localhost).
* [ ] **Weights Downloaded:** Did you run the Python script once with internet to get the `vgg_face_weights.h5`?
* [ ] **Video Path:** Is the video file inside the project folder (not a YouTube link)?
* [ ] **CORS Enabled:** Did you enable CORS in both Node (`app.use(cors())`) and Flask (`CORS(app)`)?

---

## 6. Required Python Libraries (The `requirements.txt`)

For your AI service, you will need exactly these versions to avoid compatibility headaches:

```text
flask
flask-cors
deepface
tf-keras
opencv-python
numpy
pandas

```

---
