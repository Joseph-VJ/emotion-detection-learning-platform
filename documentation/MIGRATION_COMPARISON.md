# React vs HTML/CSS/JS: Visual Comparison

## Architecture Comparison

### Current: React SPA
```
┌─────────────────────────────────────────────────────────────┐
│  Browser (http://localhost:5173)                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  React App (Single Page Application)                  │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  Components (JSX)                               │  │  │
│  │  │  - Login.jsx                                    │  │  │
│  │  │  - Dashboard.jsx                                │  │  │
│  │  │  - VideoPlayer.jsx                              │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  State Management                              │  │  │
│  │  │  - GameContext (XP, Level, Streak)             │  │  │
│  │  │  - React State (useState, useReducer)          │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  API Layer                                     │  │  │
│  │  │  - Axios (baseURL: http://localhost:5000)      │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
          │
          │ Axios/Fetch (JWT token)
          ▼
┌─────────────────────────────────────────────────────────────┐
│  Express Backend (http://localhost:5000)                    │
│  - API Routes (/api/auth, /api/missions, /api/engagement)  │
│  - JWT Authentication                                        │
│  - Sequelize ORM                                            │
└─────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│  SQLite Database (server/eduquest.db)                       │
│  - Users, Missions, EngagementLogs tables                   │
└─────────────────────────────────────────────────────────────┘
```

### Proposed: HTML/CSS/JS
```
┌─────────────────────────────────────────────────────────────┐
│  Browser (http://localhost:5000)                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Static Files (Express serves from public/)           │  │
│  │                                                        │  │
│  │  pages/                                               │  │
│  │  ├── login.html        ───►  login.js                 │  │
│  │  ├── dashboard.html    ───►  dashboard.js             │  │
│  │  ├── classroom.html    ───►  classroom.js             │  │
│  │  └── leaderboard.html  ───►  leaderboard.js           │  │
│  │                                                        │  │
│  │  assets/                                              │  │
│  │  ├── css/                                             │  │
│  │  │   ├── main.css (Design system variables)          │  │
│  │  │   └── components.css (Reusable classes)           │  │
│  │  └── js/                                              │  │
│  │      ├── api.js (fetch wrapper)                       │  │
│  │      ├── state.js (simple store pattern)              │  │
│  │      └── auth.js (JWT helpers)                        │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
          │
          │ Fetch API (JWT token in headers)
          ▼
┌─────────────────────────────────────────────────────────────┐
│  Express Backend (http://localhost:5000)                    │
│  - API Routes (unchanged!)                                  │
│  - JWT Authentication (unchanged!)                          │
│  - Sequelize ORM (unchanged!)                               │
│  + Static file serving (app.use(express.static('public'))) │
└─────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│  SQLite Database (server/eduquest.db) - UNCHANGED           │
└─────────────────────────────────────────────────────────────┘
```

---

## Code Comparison

### 1. Component Structure

#### React: Login Component
```jsx
// client/src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid credentials');
    }
  }

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="error">{error}</div>}
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
```

#### HTML/CSS/JS: Login Page
```html
<!-- public/pages/login.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Login - EduQuest</title>
  <link rel="stylesheet" href="/assets/css/main.css">
  <link rel="stylesheet" href="/assets/css/pages/login.css">
</head>
<body>
  <div class="login-page">
    <div class="glass-card login-card">
      <h1>Welcome Back</h1>
      <form id="login-form">
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="email" required>
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="password" required>
        </div>
        <div id="error-message" class="error hidden"></div>
        <button type="submit">Login</button>
      </form>
    </div>
  </div>
  <script src="/assets/js/api.js"></script>
  <script src="/assets/js/pages/login.js"></script>
</body>
</html>
```

```javascript
// public/assets/js/pages/login.js
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('error-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const data = await API.auth.login(email, password);
      localStorage.setItem('token', data.token);
      Store.setState({ user: data.user });
      window.location.href = '/pages/dashboard.html';
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.classList.remove('hidden');
    }
  });
});
```

---

### 2. State Management

#### React: GameContext
```jsx
// client/src/context/GameContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export function GameProvider({ children }) {
  const [xp, setXP] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('gameState');
    if (saved) {
      const { xp, level, streak } = JSON.parse(saved);
      setXP(xp);
      setLevel(level);
      setStreak(streak);
    }
  }, []);

  const addXP = (amount) => {
    setXP(prev => {
      const newXP = prev + amount;
      if (newXP >= level * 1000) {
        setLevel(l => l + 1);
        showLevelUpAnimation(l + 1);
      }
      return newXP;
    });
  };

  return (
    <GameContext.Provider value={{ xp, level, streak, addXP }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
```

```jsx
// Usage in component
function Dashboard() {
  const { xp, level, addXP } = useGame();

  return (
    <div>
      <p>Level: {level}</p>
      <p>XP: {xp}</p>
      <button onClick={() => addXP(100)}>Complete Mission</button>
    </div>
  );
}
```

#### HTML/CSS/JS: Store Pattern
```javascript
// public/assets/js/state.js
const Store = {
  state: {
    xp: 0,
    level: 1,
    streak: 0,
    user: null
  },
  listeners: [],

  init() {
    const saved = localStorage.getItem('eduquest_state');
    if (saved) {
      this.state = { ...this.state, ...JSON.parse(saved) };
    }
  },

  getState() {
    return { ...this.state };
  },

  setState(updates) {
    this.state = { ...this.state, ...updates };
    this.notify();
    this.persist();
  },

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  },

  notify() {
    this.listeners.forEach(listener => listener(this.state));
  },

  persist() {
    localStorage.setItem('eduquest_state', JSON.stringify(this.state));
  },

  // Game-specific methods
  addXP(amount) {
    const newXP = this.state.xp + amount;
    const xpForNextLevel = this.state.level * 1000;

    if (newXP >= xpForNextLevel) {
      this.setState({
        xp: newXP - xpForNextLevel,
        level: this.state.level + 1
      });
      UI.showLevelUpAnimation(this.state.level + 1);
    } else {
      this.setState({ xp: newXP });
    }
  }
};

// Initialize on load
Store.init();
```

```javascript
// Usage in page script
document.addEventListener('DOMContentLoaded', () => {
  const { xp, level } = Store.getState();

  document.querySelector('.xp-text').textContent = `${xp} / ${level * 1000} XP`;
  document.querySelector('.level-text').textContent = `Level ${level}`;

  document.querySelector('.complete-mission-btn').addEventListener('click', () => {
    Store.addXP(100);
  });

  // Subscribe to state changes
  Store.subscribe((state) => {
    document.querySelector('.xp-text').textContent = `${state.xp} / ${state.level * 1000} XP`;
    document.querySelector('.level-text').textContent = `Level ${state.level}`;
  });
});
```

---

### 3. API Calls

#### React: Axios
```javascript
// client/src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Request interceptor for JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data)
};

export const missionsAPI = {
  getAll: () => api.get('/missions'),
  getById: (id) => api.get(`/missions/${id}`)
};

// Usage
import { authAPI } from '../api';
const response = await authAPI.login(email, password);
```

#### HTML/CSS/JS: Fetch Wrapper
```javascript
// public/assets/js/api.js
const API = {
  baseURL: 'http://localhost:5000/api',

  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'API Error');
    }

    return response.json();
  },

  get(endpoint) {
    return this.request(endpoint);
  },

  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  auth: {
    login: (email, password) => API.post('/auth/login', { email, password }),
    register: (data) => API.post('/auth/register', data)
  },

  missions: {
    getAll: () => API.get('/missions'),
    getById: (id) => API.get(`/missions/${id}`)
  }
};

// Usage
const data = await API.auth.login(email, password);
```

---

### 4. Video Player + Emotion Detection

#### React: Custom Hook
```jsx
// client/src/hooks/useEmotionDetection.js
import { useState, useEffect, useRef } from 'react';
import Webcam from 'react-webcam';

export function useEmotionDetection(missionId) {
  const [emotion, setEmotion] = useState('neutral');
  const [score, setScore] = useState(0.6);
  const webcamRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(async () => {
      const imageSrc = webcamRef.current.getScreenshot();
      const result = await fetch('http://localhost:5001/analyze-emotion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageSrc })
      }).then(r => r.json());

      setEmotion(result.emotion);
      setScore(result.score);

      await API.post('/engagement/log', {
        missionId,
        emotion: result.emotion,
        score: result.score
      });
    }, 5000);

    return () => clearInterval(intervalRef.current);
  }, [missionId]);

  return { webcamRef, emotion, score };
}

// Usage
function Classroom() {
  const { webcamRef, emotion, score } = useEmotionDetection(missionId);

  return (
    <div>
      <Webcam ref={webcamRef} />
      <p>Current emotion: {emotion} (score: {score})</p>
    </div>
  );
}
```

#### HTML/CSS/JS: Module Pattern
```javascript
// public/assets/js/pages/classroom.js
const Classroom = {
  missionId: null,
  webcam: null,
  emotionInterval: null,
  lowEngagementCount: 0,

  init(missionId) {
    this.missionId = missionId;
    this.webcam = document.getElementById('webcam');
    this.setupWebcam();
  },

  async setupWebcam() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      this.webcam.srcObject = stream;
      this.startEmotionDetection();
    } catch (error) {
      console.error('Webcam access denied:', error);
      this.showWebcamError();
    }
  },

  startEmotionDetection() {
    this.emotionInterval = setInterval(async () => {
      const frame = this.captureFrame();

      try {
        const result = await this.analyzeEmotion(frame);
        this.updateEmotionUI(result);

        if (result.score < 0.5) {
          this.lowEngagementCount++;
          if (this.lowEngagementCount >= 2) {
            this.showInterventionModal();
          }
        } else {
          this.lowEngagementCount = 0;
        }

        await API.engagement.log({
          missionId: this.missionId,
          emotion: result.emotion,
          score: result.score,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Emotion detection failed:', error);
      }
    }, 5000);
  },

  captureFrame() {
    const canvas = document.createElement('canvas');
    canvas.width = this.webcam.videoWidth;
    canvas.height = this.webcam.videoHeight;
    canvas.getContext('2d').drawImage(this.webcam, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
  },

  async analyzeEmotion(base64Image) {
    const response = await fetch('http://localhost:5001/analyze-emotion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Image })
    });

    if (!response.ok) {
      throw new Error('AI service unavailable');
    }

    return response.json();
  },

  updateEmotionUI(result) {
    document.querySelector('.emotion-icon').className = `emotion-icon emotion-${result.emotion}`;
    document.querySelector('.emotion-text').textContent = result.emotion;
    document.querySelector('.engagement-score').style.width = `${result.score * 100}%`;
  },

  showInterventionModal() {
    clearInterval(this.emotionInterval);
    const modal = document.getElementById('intervention-modal');
    modal.classList.remove('hidden');
  },

  rewind() {
    const video = document.getElementById('video-player');
    video.currentTime = Math.max(0, video.currentTime - 30);
    this.closeModal();
    this.lowEngagementCount = 0;
    this.startEmotionDetection();
  },

  closeModal() {
    document.getElementById('intervention-modal').classList.add('hidden');
  },

  cleanup() {
    if (this.emotionInterval) {
      clearInterval(this.emotionInterval);
    }
    if (this.webcam && this.webcam.srcObject) {
      this.webcam.srcObject.getTracks().forEach(track => track.stop());
    }
  }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const missionId = new URLSearchParams(window.location.search).get('missionId');
  Classroom.init(missionId);

  // Event listeners
  document.getElementById('rewind-btn').addEventListener('click', () => Classroom.rewind());
  document.getElementById('continue-btn').addEventListener('click', () => Classroom.closeModal());
});
```

---

## File Count Comparison

| Category | React | HTML/CSS/JS |
|----------|-------|-------------|
| **Components** | ~15 JSX files | ~10 HTML pages |
| **Styles** | 1 index.css + Tailwind | 5 CSS files (main, components, pages) |
| **Scripts** | ~20 JSX/JS files | ~15 JS modules |
| **Build Config** | vite.config.js, package.json | None (or minimal) |
| **Node Modules** | ~300MB | 0 (frontend) |

**Result**: Simpler structure, fewer dependencies, easier to understand.

---

## Performance Comparison

| Metric | React | HTML/CSS/JS |
|--------|-------|-------------|
| **Initial Load** | ~150KB (React + ReactDOM) | ~10KB (no framework) |
| **Time to Interactive** | ~2-3 seconds | ~1 second |
| **Bundle Size** | ~500KB (minified) | ~100KB (all assets) |
| **Runtime** | Virtual DOM diffing | Direct DOM manipulation |
| **Updates** | Automatic (state change) | Manual (subscribe pattern) |

**Note**: For a college project with ~10 pages, the performance difference is negligible. The simplicity of vanilla JS outweighs the performance benefits of React.

---

## Summary

### When to Use React
- Large application (20+ pages)
- Complex state management
- Team of React developers
- Need for ecosystem (Redux, React Router, etc.)
- Component reusability is critical

### When to Use HTML/CSS/JS
- Small to medium application (<15 pages)
- Learning project
- Want to understand fundamentals
- Simple state management needs
- **College project with demo requirements**

### For EduQuest
The HTML/CSS/JS approach is ideal because:
1. **Portability**: Single folder, no build step
2. **Simplicity**: Easy to explain during demo
3. **Performance**: Faster load times for reviewers
4. **Learning**: Shows understanding of web fundamentals
5. **Design System**: Stitch templates use vanilla HTML/CSS anyway

---

**Decision**: Proceed with HTML/CSS/JS migration using Cobalt & Ivory design system from Stitch templates.
