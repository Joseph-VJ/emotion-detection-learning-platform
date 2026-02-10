# EduQuest React → HTML/CSS/JS Migration Guide

## Executive Summary

This document outlines the complete migration of EduQuest from a **React 19 + Vite** frontend to **vanilla HTML, CSS, and JavaScript**, adopting the beautiful **"Cobalt & Ivory" design system** from the 14 Stitch design templates.

---

## Table of Contents

1. [Migration Overview](#migration-overview)
2. [Design System: Cobalt & Ivory](#design-system-cobalt--ivory)
3. [Technical Architecture](#technical-architecture)
4. [Feature Mapping](#feature-mapping)
5. [File Structure](#file-structure)
6. [Component Migration Strategy](#component-migration-strategy)
7. [State Management Without React](#state-management-without-react)
8. [API Integration](#api-integration)
9. [Routing](#routing)
10. [Special Features](#special-features)
11. [Implementation Phases](#implementation-phases)

---

## Migration Overview

### Current Stack (React)
```
React 19.2.0
├── Vite 7.2.4 (build tool)
├── Tailwind CSS 3.4.1
├── React Router (client-side routing)
├── React Context (state management)
├── axios (API client)
├── react-webcam (webcam capture)
├── canvas-confetti (celebrations)
├── framer-motion (animations)
└── recharts (charts)
```

### Target Stack (Vanilla)
```
HTML5 + CSS3 + JavaScript ES6+
├── Tailwind CSS 3.4.1 (CDN)
├── Vanilla JS Router (SPA routing)
├── Vanilla JS State Store (Pub/Sub pattern)
├── fetch API (replace axios)
├── getUserMedia API (webcam capture)
├── canvas-confetti (CDN)
├── CSS Transitions/Animations (replace framer-motion)
└── Chart.js (CDN, replace recharts)
```

### What Stays The Same
- ✅ **Backend**: Node.js + Express + SQLite (zero changes)
- ✅ **API Endpoints**: All `/api/*` routes unchanged
- ✅ **Database**: SQLite schema unchanged
- ✅ **AI Service**: Python Flask + DeepFace (optional)

---

## Design System: "Cobalt & Ivory"

### Color Palette

```css
/* Primary Colors */
--cobalt: #0047AB;           /* Cobalt Blue */
--cobalt-dark: #002D62;      /* Deep Cobalt */
--cobalt-light: #4169E1;     /* Royal Blueish */
--cobalt-subtle: rgba(0, 71, 171, 0.08);

/* Background Colors */
--ivory: #FFFFF0;
--ivory-canvas: #FDFBF7;     /* Main canvas */
--ivory-surface: #FFFFFF;    /* Cards/Surfaces */

/* Accent Colors */
--emerald-soft: #34D399;
--emerald-action: #10B981;
--emerald-dark: #059669;

/* Text Colors */
--slate-800: #1e293b;
--slate-900: #0f172a;
--slate-400: #94a3b8;
```

### Typography

```css
/* Fonts */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;500;600;700&display=swap');

font-family: 'Inter', sans-serif;
```

### Glassmorphism Effects

```css
.glass-card {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(0, 71, 171, 0.15);
    box-shadow: 0 4px 20px -5px rgba(0, 45, 98, 0.05);
}

.glass-card-hover:hover {
    border-color: rgba(0, 71, 171, 0.4);
    transform: translateY(-2px);
    box-shadow: 0 10px 30px -5px rgba(0, 45, 98, 0.1);
}
```

### Sidebar Design

```css
.sidebar-bg {
    background: linear-gradient(180deg, #00308F 0%, #002D62 100%);
    box-shadow: 4px 0 24px rgba(0, 45, 98, 0.15);
}
```

---

## Technical Architecture

### New Folder Structure

```
public/                          # Static assets
├── assets/
│   ├── images/
│   ├── videos/
│   └── fonts/
├── index.html                   # Entry point
└── 404.html

src/                             # (REMOVED - migrating to scripts/)
scripts/                         # NEW: All JavaScript
├── core/
│   ├── App.js                   # Main app controller
│   ├── Router.js                # SPA router
│   ├── State.js                 # Global state store
│   ├── API.js                   # API client (fetch wrapper)
│   └── Utils.js                 # Utility functions
├── components/
│   ├── layout/
│   │   ├── Sidebar.js
│   │   ├── Header.js
│   │   └── Navigation.js
│   ├── game/
│   │   ├── GameLayer.js
│   │   ├── XPBar.js
│   │   ├── LevelUpModal.js
│   │   ├── StreakFire.js
│   │   ├── AchievementModal.js
│   │   └── Toast.js
│   ├── video/
│   │   ├── VideoPlayer.js
│   │   └── WebcamCapture.js
│   └── ...
├── pages/
│   ├── Login.js
│   ├── Dashboard.js
│   ├── CourseCatalog.js
│   ├── Classroom.js
│   ├── AdminDashboard.js
│   └── ...
└── styles/
    ├── main.css                 # Global styles + Tailwind
    ├── components.css           # Component-specific styles
    └── animations.css           # Custom animations
```

---

## Feature Mapping

### React → Vanilla JS Equivalents

| React Feature | Vanilla JS Approach |
|--------------|-------------------|
| `useState()` | Proxy-based state store with pub/sub |
| `useEffect()` | Manual event listeners, lifecycle hooks |
| `useContext()` | Global `window.appState` object |
| JSX | Template literals + DOM manipulation |
| React Router | Custom hash-based or history API router |
| Component props | Parameter passing in constructor functions |
| Event handlers | `addEventListener()` |
| Conditional rendering | Template string conditionals |
| Lists/arrays | `Array.map()` + `innerHTML` |

---

## State Management Without React

### Global State Store Pattern

```javascript
// scripts/core/State.js
class StateStore {
    constructor(initialState = {}) {
        this.state = initialState;
        this.listeners = new Set();
    }

    // Get entire state
    getState() {
        return this.state;
    }

    // Get specific key
    get(key) {
        return this.state[key];
    }

    // Set specific key and notify listeners
    set(key, value) {
        this.state[key] = value;
        this.notify();
    }

    // Update nested property
    update(path, value) {
        const keys = path.split('.');
        let obj = this.state;
        for (let i = 0; i < keys.length - 1; i++) {
            obj = obj[keys[i]];
        }
        obj[keys[keys.length - 1]] = value;
        this.notify();
    }

    // Subscribe to state changes
    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    // Notify all listeners
    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }
}

// Global state instance
const appState = new StateStore({
    user: null,
    missions: [],
    currentMission: null,
    gamification: {
        xp: 0,
        level: 1,
        streak: 0,
        coins: 0,
        gems: 0
    }
});
```

### Usage Example

```javascript
// Subscribe to changes
appState.subscribe((state) => {
    console.log('State changed:', state);
    renderHeader(); // Re-render header on any change
});

// Update state
appState.set('user', userData);
appState.update('gamification.xp', 1500);
```

---

## API Integration

### Replacing Axios with Fetch

```javascript
// scripts/core/API.js
const API_BASE = 'http://localhost:5000/api';

class API {
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const token = localStorage.getItem('authToken');

        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers
            }
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API Error');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    }

    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    }

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

const api = new API();

// Auth endpoints
api.auth = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (data) => api.post('/auth/register', data),
    logout: () => api.post('/auth/logout')
};

// Missions endpoints
api.missions = {
    getAll: () => api.get('/missions'),
    getById: (id) => api.get(`/missions/${id}`),
    getBySubject: (subject) => api.get(`/missions/subject/${subject}`)
};

// Engagement endpoints
api.engagement = {
    log: (data) => api.post('/engagement/log', data),
    getStats: (missionId) => api.get(`/engagement/stats/${missionId}`),
    getSummary: () => api.get('/engagement/summary')
};
```

---

## Routing

### Custom SPA Router

```javascript
// scripts/core/Router.js
class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;

        // Handle browser back/forward
        window.addEventListener('popstate', () => {
            this.navigate(window.location.pathname, false);
        });
    }

    // Register a route
    addRoute(path, component) {
        this.routes.set(path, component);
    }

    // Navigate to a route
    navigate(path, pushState = true) {
        const component = this.routes.get(path) || this.routes.get('/404');

        if (pushState) {
            window.history.pushState({}, '', path);
        }

        this.currentRoute = path;
        this.render(component);
    }

    // Render component
    render(component) {
        const app = document.getElementById('app');
        if (app && component) {
            app.innerHTML = component.render();
            component.afterRender?.(); // Lifecycle hook
        }
    }

    // Start router
    start() {
        const path = window.location.pathname;
        this.navigate(path, false);
    }
}

const router = new Router();

// Register routes
router.addRoute('/', DashboardPage);
router.addRoute('/login', LoginPage);
router.addRoute('/courses', CourseCatalogPage);
router.addRoute('/classroom/:id', ClassroomPage);
router.addRoute('/admin', AdminDashboardPage);
router.addRoute('/404', NotFoundPage);

// Start
router.start();
```

---

## Component Migration Strategy

### React Component → Vanilla JS Component

**Before (React):**
```jsx
function XPBar({ xp, xpToNextLevel, level }) {
    const percentage = (xp / xpToNextLevel) * 100;

    return (
        <div className="xp-bar">
            <div className="xp-fill" style={{ width: `${percentage}%` }}></div>
            <span>Level {level}</span>
        </div>
    );
}
```

**After (Vanilla JS):**
```javascript
// XPBar.js
class XPBar {
    constructor(props) {
        this.props = props;
    }

    render() {
        const { xp, xpToNextLevel, level } = this.props;
        const percentage = (xp / xpToNextLevel) * 100;

        return `
            <div class="xp-bar">
                <div class="xp-fill" style="width: ${percentage}%"></div>
                <span>Level ${level}</span>
            </div>
        `;
    }
}

// Usage
const xpBar = new XPBar({ xp: 500, xpToNextLevel: 1000, level: 3 });
document.getElementById('xp-container').innerHTML = xpBar.render();
```

---

## Special Features

### 1. Webcam Capture (Emotion Detection)

```javascript
// scripts/components/video/WebcamCapture.js
class WebcamCapture {
    constructor(videoElement, onFrame) {
        this.video = videoElement;
        this.onFrame = onFrame;
        this.stream = null;
        this.interval = null;
    }

    async start() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }
            });
            this.video.srcObject = this.stream;

            // Capture frame every 5 seconds
            this.interval = setInterval(() => {
                this.captureFrame();
            }, 5000);
        } catch (error) {
            console.error('Webcam error:', error);
        }
    }

    captureFrame() {
        const canvas = document.createElement('canvas');
        canvas.width = this.video.videoWidth;
        canvas.height = this.video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(this.video, 0, 0);

        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        this.onFrame(base64);
    }

    stop() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
        if (this.interval) {
            clearInterval(this.interval);
        }
    }
}
```

### 2. Emotion Detection (AI Service)

```javascript
// scripts/services/EmotionService.js
class EmotionService {
    constructor() {
        this.aiServiceUrl = 'http://localhost:5001';
    }

    async analyzeEmotion(base64Image) {
        try {
            const response = await fetch(`${this.aiServiceUrl}/analyze-emotion`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: base64Image })
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Emotion detection error:', error);
            return { emotion: 'neutral', score: 0.5 };
        }
    }

    calculateEngagementScore(emotion) {
        const scores = {
            happy: 1.0,
            neutral: 0.6,
            surprise: 0.7,
            sad: 0.3,
            fear: 0.2,
            angry: 0.1,
            disgust: 0.1
        };
        return scores[emotion] || 0.5;
    }
}
```

### 3. Gamification: XP System

```javascript
// scripts/services/GamificationService.js
class GamificationService {
    constructor(stateStore) {
        this.state = stateStore;
    }

    addXP(amount) {
        const user = this.state.get('user');
        if (!user) return;

        const newXP = user.xp + amount;
        let newLevel = user.level;
        let xpToNext = user.xpToNextLevel;

        // Level up logic
        while (newXP >= xpToNext) {
            newLevel++;
            xpToNext = newLevel * 1000;
            this.triggerLevelUp(newLevel);
        }

        this.state.update('user.xp', newXP);
        this.state.update('user.level', newLevel);
        this.state.update('user.xpToNextLevel', xpToNext);
    }

    triggerLevelUp(level) {
        // Show level up modal
        const modal = new LevelUpModal({ level });
        document.body.appendChild(modal.render());

        // Trigger confetti
        confetti({
            particleCount: 150,
            spread: 100,
            colors: ['#0047AB', '#10B981', '#F59E0B'],
            origin: { y: 0.6 }
        });
    }
}
```

### 4. Video Player with Interventions

```javascript
// scripts/components/video/VideoPlayer.js
class VideoPlayer {
    constructor(container, mission, emotionService) {
        this.container = container;
        this.mission = mission;
        this.emotionService = emotionService;
        this.video = null;
        this.webcam = null;
        this.confusionCount = 0;
    }

    render() {
        return `
            <div class="video-player-container">
                <video id="main-video" controls>
                    <source src="${this.mission.videoUrl}" type="video/mp4">
                </video>
                <div id="webcam-container"></div>
                <div id="intervention-modal" class="hidden">
                    <p>You seem confused. Rewind 30s or Continue?</p>
                    <button onclick="this.rewind()">Rewind 30s</button>
                    <button onclick="this.continue()">Continue</button>
                </div>
            </div>
        `;
    }

    afterRender() {
        this.video = document.getElementById('main-video');
        this.webcam = new WebcamCapture(
            document.getElementById('webcam-video'),
            this.handleFrame.bind(this)
        );
        this.webcam.start();
    }

    async handleFrame(base64Image) {
        const result = await this.emotionService.analyzeEmotion(base64Image);
        const score = this.emotionService.calculateEngagementScore(result.emotion);

        if (score < 0.3) {
            this.confusionCount++;
            if (this.confusionCount >= 2) {
                this.showIntervention();
                this.confusionCount = 0;
            }
        } else {
            this.confusionCount = 0;
        }

        // Log to backend
        api.engagement.log({
            missionId: this.mission.id,
            emotion: result.emotion,
            score: score,
            timestamp: new Date().toISOString()
        });
    }

    showIntervention() {
        this.video.pause();
        document.getElementById('intervention-modal').classList.remove('hidden');
    }

    rewind() {
        this.video.currentTime = Math.max(0, this.video.currentTime - 30);
        this.video.play();
        document.getElementById('intervention-modal').classList.add('hidden');
    }

    continue() {
        this.video.play();
        document.getElementById('intervention-modal').classList.add('hidden');
    }
}
```

---

## Implementation Phases

### Phase 1: Foundation Setup (Week 1)
- [ ] Create new folder structure
- [ ] Set up `index.html` with Tailwind CDN
- [ ] Implement `State.js` global store
- [ ] Implement `Router.js` for navigation
- [ ] Implement `API.js` fetch wrapper
- [ ] Create base layout components (Sidebar, Header)

### Phase 2: Authentication (Week 1)
- [ ] Build Login page
- [ ] Build Register page
- [ ] Implement JWT token storage
- [ ] Add auth state to global store
- [ ] Protect routes middleware

### Phase 3: Dashboard & Course Catalog (Week 2)
- [ ] Build Dashboard page (Stitch design 1-3)
- [ ] Build Course Catalog page (Stitch design 2)
- [ ] Implement course cards with glassmorphism
- [ ] Add search and filter functionality
- [ ] Connect to backend API

### Phase 4: Classroom & Video Player (Week 2-3)
- [ ] Build Classroom page layout
- [ ] Implement Video Player component
- [ ] Implement Webcam Capture
- [ ] Connect to AI emotion service
- [ ] Build intervention modal
- [ ] Implement engagement tracking

### Phase 5: Gamification System (Week 3)
- [ ] Build XP bar component
- [ ] Implement level up modal
- [ ] Build achievement system
- [ ] Create streak fire indicator
- [ ] Add celebration effects (confetti)
- [ ] Build rewards shop

### Phase 6: Admin Features (Week 4)
- [ ] Build Admin Dashboard (Stitch design 10)
- [ ] Create Mission Builder (Stitch design 10)
- [ ] Build User Management
- [ ] Implement Reports page
- [ ] Add analytics charts

### Phase 7: Polish & Testing (Week 4-5)
- [ ] Apply all Stitch design variations
- [ ] Responsive design testing
- [ ] Cross-browser testing
- [ ] Performance optimization
- [ ] Accessibility audit (WCAG AA)
- [ ] End-to-end testing

---

## Development Commands

### Starting the Project

```bash
# Backend (unchanged)
cd server
npm start

# Frontend (NEW - simple HTTP server)
# Option 1: Python
python -m http.server 5173

# Option 2: Node.js
npx serve -p 5173

# Option 3: VSCode Live Server extension
```

### Building for Production

```bash
# No build step needed! Just minify CSS/JS:
# Use a tool like terser or esbuild

npx esbuild scripts/core/App.js \
  --bundle \
  --minify \
  --outfile=public/assets/app.js
```

---

## Key Decisions & Rationale

### Why Vanilla HTML/CSS/JS?

1. **Simplicity**: No build tools, no node_modules, instant understanding
2. **Performance**: Smaller bundle sizes, no virtual DOM overhead
3. **Portability**: Single folder can be copied anywhere, runs offline
4. **College Project**: Easier to explain and demonstrate

### What We Lose

- ❌ React DevTools for debugging
- ❌ JSX syntax (write HTML strings instead)
- ❌ Hot Module Replacement (HMR)
- ❌ Component linting with ESLint React rules

### What We Gain

- ✅ Zero build configuration
- ✅ Runs in any browser without compilation
- ✅ Easier to understand for beginners
- ✅ Smaller attack surface (no npm vulnerabilities)

---

## Troubleshooting

### Common Issues

**Issue: CORS errors when calling API**
```javascript
// Ensure backend has CORS enabled
// server.js
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true
}));
```

**Issue: Webcam not working**
```javascript
// Must use HTTPS or localhost
navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => { /* ... */ })
    .catch(err => console.error('Camera denied:', err));
```

**Issue: State not updating UI**
```javascript
// Always subscribe to state changes
appState.subscribe((state) => {
    renderComponent();
});
```

---

## Performance Optimization

### Lazy Loading Pages

```javascript
router.addRoute('/courses', () => {
    import('./pages/CourseCatalog.js').then(module => {
        const page = new module.default();
        page.render();
    });
});
```

### Debounce Search Input

```javascript
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

searchInput.addEventListener('input', debounce((e) => {
    filterCourses(e.target.value);
}, 300));
```

---

## Accessibility Checklist

- [ ] All images have `alt` attributes
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] ARIA labels on interactive elements
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG AA
- [ ] Reduced motion support for animations
- [ ] Screen reader testing

---

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Full Support |
| Firefox | 88+ | ✅ Full Support |
| Safari | 14+ | ✅ Full Support |
| Edge | 90+ | ✅ Full Support |
| IE 11 | - | ❌ Not Supported |

---

## Next Steps

1. **Review this plan** with your team
2. **Set up the folder structure**
3. **Start with Phase 1**: Foundation
4. **Test incrementally** after each phase
5. **Document any deviations** from this plan

---

## Appendix: Stitch Design Mapping

| Dashboard # | Page | Purpose |
|------------|------|---------|
| 1 | Dashboard Overview | Hero section, stats cards |
| 2 | Course Catalog | Course grid, filters |
| 3-9 | Various Dashboard Views | Analytics, progress, etc. |
| 10 | Course Builder | Admin mission editor |
| 11 | Creator Studio | Admin workflow |

---

*Document Version: 1.0*
*Last Updated: 2025-02-04*
*Author: Migration Plan*
