# EduQuest: HTML/CSS/JS Migration Plan

## Executive Summary

This document outlines the migration of EduQuest from a React-based SPA to plain HTML/CSS/JavaScript, adopting the **"Cobalt & Ivory"** design system from Stitch templates.

---

## Current State

### Technology Stack
- **Frontend**: React 19 + Vite + Tailwind CSS
- **Backend**: Node.js + Express + SQLite
- **AI Service**: Python + Flask + DeepFace (optional)
- **Database**: SQLite (portable `.db` file)

### Current Features
1. **Authentication**: JWT-based login/register
2. **Missions System**: Video lessons with prerequisites
3. **Gamification**: XP, levels, streaks, achievements
4. **Emotion Detection**: Webcam capture → DeepFace analysis → adaptive interventions
5. **Video Player**: Custom player with progress tracking
6. **Progress Tracking**: Watch time, completion status
7. **Admin Dashboard**: User management, mission management

### Current File Structure
```
client/
├── src/
│   ├── api.js           # Axios API client
│   ├── context/
│   │   └── GameContext.jsx  # Gamification state
│   ├── components/
│   │   ├── video/        # VideoPlayer, WebcamCapture
│   │   ├── game/         # XP bar, badges, streak
│   │   └── ui/           # Auth forms, modals
│   └── pages/
│       ├── Login.jsx
│       ├── Dashboard.jsx
│       └── Classroom.jsx
```

---

## Design System: Cobalt & Ivory

From Stitch templates (`stitch/eduquest_elite_minimalist_dashboard_*`)

### Color Palette
```css
--cobalt: #0047AB              /* Primary blue */
--cobalt-dark: #002D62         /* Deep blue for gradients */
--cobalt-light: #4169E1        /* Lighter blue */
--cobalt-subtle: rgba(0, 71, 171, 0.08)  /* Background tint */

--ivory: #FFFFF0               /* Main background */
--ivory-canvas: #FDFBF7        /* Alternative bg */

--emerald-soft: #34D399        /* Success states */
--emerald-action: #10B981      /* Primary action button */
--emerald-dark: #059669        /* Hover state */
```

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 200 (light), 300, 400, 500, 600, 700
- **Display**: Used for hero sections, headers

### Visual Style
1. **Glassmorphism**: `backdrop-filter: blur(12-24px)` with semi-transparent backgrounds
2. **Sidebar**: Vertical gradient (deep cobalt to dark cobalt)
3. **Cards**: Rounded corners (16-24px), subtle borders, hover lift effects
4. **Shadows**: Multi-layered, colored shadows with cobalt tint
5. **Icons**: Material Symbols Outlined

### Component Patterns from Stitch

#### Glass Card
```html
<div class="glass-card rounded-2xl p-6">
  <!-- Content -->
</div>
```

```css
.glass-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(0, 71, 171, 0.15);
  box-shadow: 0 4px 20px -5px rgba(0, 45, 98, 0.05);
}
```

#### Sidebar Navigation
```html
<aside class="sidebar-bg w-[90px] lg:w-[100px] h-[calc(100vh-2rem)] m-4 rounded-[24px]">
  <nav class="flex flex-col gap-6">
    <!-- Nav items with tooltips -->
  </nav>
</aside>
```

#### Course Card
```html
<div class="course-card rounded-[20px] p-4 flex flex-col h-full group">
  <div class="aspect-[16/10] rounded-xl overflow-hidden">
    <!-- Thumbnail -->
  </div>
  <div class="flex flex-col flex-1">
    <!-- Title, description, enroll button -->
  </div>
</div>
```

---

## Migration Architecture

### New Frontend Structure
```
public/                     # Static frontend (serves from Express)
├── index.html             # Entry point
├── pages/
│   ├── login.html
│   ├── dashboard.html
│   ├── classroom.html
│   ├── video-player.html
│   ├── leaderboard.html
│   └── profile.html
├── assets/
│   ├── css/
│   │   ├── main.css       # Global styles + design system
│   │   ├── components.css # Reusable components
│   │   └── pages/         # Page-specific styles
│   ├── js/
│   │   ├── api.js         # API wrapper (fetch-based)
│   │   ├── state.js       # Simple state management
│   │   ├── auth.js        # Authentication helpers
│   │   ├── gamification.js # XP, levels, streaks
│   │   ├── video.js       # Video player logic
│   │   ├── emotion.js     # Emotion detection
│   │   └── pages/         # Page-specific scripts
│   └── images/
└── components/            # Shared HTML snippets
    ├── sidebar.html
    ├── header.html
    ├── xp-bar.html
    └── modals.html
```

### State Management (Replacing React Context)

#### Simple Store Pattern
```javascript
// assets/js/state.js
const Store = {
  state: {
    user: null,
    xp: 0,
    level: 1,
    streak: 0,
    missions: [],
    currentMission: null
  },
  listeners: [],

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

  hydrate() {
    const saved = localStorage.getItem('eduquest_state');
    if (saved) {
      this.state = { ...this.state, ...JSON.parse(saved) };
    }
  }
};
```

### API Layer (Replacing Axios)

```javascript
// assets/js/api.js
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
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  },

  get: (endpoint) => API.request(endpoint),
  post: (endpoint, data) => API.request(endpoint, {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  auth: {
    login: (email, password) => API.post('/auth/login', { email, password }),
    register: (data) => API.post('/auth/register', data),
  },

  missions: {
    getAll: () => API.get('/missions'),
    getById: (id) => API.get(`/missions/${id}`),
  },

  engagement: {
    log: (data) => API.post('/engagement/log', data),
    getStats: (missionId) => API.get(`/engagement/stats/${missionId}`)
  }
};
```

---

## Page-by-Page Migration Plan

### 1. Login Page (`pages/login.html`)

**Features to Migrate**:
- Email/password form
- JWT token storage
- Error handling
- Redirect to dashboard on success

**Stitch Design Reference**:
- Clean, centered card
- Glassmorphism background
- Cobalt gradient accents

**Key JavaScript**:
```javascript
// assets/js/pages/login.js
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const data = await API.auth.login(email, password);
    localStorage.setItem('token', data.token);
    Store.setState({ user: data.user });
    window.location.href = '/pages/dashboard.html';
  } catch (error) {
    showError(error.message);
  }
}
```

---

### 2. Dashboard (`pages/dashboard.html`)

**Features to Migrate**:
- User greeting with level
- XP progress bar
- Current mission card
- Mission grid (prerequisites handled)
- Streak display

**Stitch Design Reference**: `dashboard_1/code.html`
- Hero section with gradient background
- Glass cards for stats
- Course grid with hover effects

**Key Components**:
```html
<!-- XP Bar -->
<div class="xp-bar">
  <div class="xp-fill" style="width: ${xpPercent}%"></div>
  <span class="xp-text">${xp} / ${nextLevelXp} XP</span>
</div>

<!-- Mission Card -->
<div class="mission-card glass-card" data-mission-id="${mission.id}">
  <img src="${mission.thumbnailUrl}" class="mission-thumbnail">
  <h3>${mission.title}</h3>
  <div class="difficulty-badge">${mission.difficulty}</div>
  <button onclick="startMission(${mission.id})">Start</button>
</div>
```

---

### 3. Classroom/Video Player (`pages/classroom.html`)

**Features to Migrate**:
- Video player with custom controls
- Webcam capture (every 5 seconds)
- Emotion detection (via AI service)
- Adaptive intervention modal
- Progress tracking
- Mission completion check

**Stitch Design Reference**: `dashboard_3/code.html` or `dashboard_4/code.html`

**Key JavaScript**:
```javascript
// assets/js/pages/classroom.js
const Classroom = {
  video: null,
  webcam: null,
  emotionInterval: null,
  lowEngagementCount: 0,

  async init() {
    this.video = document.getElementById('video-player');
    this.webcam = document.getElementById('webcam');

    await this.startWebcam();
    this.startEmotionDetection();
    this.trackProgress();
  },

  async startWebcam() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    this.webcam.srcObject = stream;
  },

  startEmotionDetection() {
    this.emotionInterval = setInterval(async () => {
      const frame = this.captureFrame();
      const result = await API.ai.analyzeEmotion(frame);

      if (result.score < 0.5) {
        this.lowEngagementCount++;
        if (this.lowEngagementCount >= 2) {
          this.showInterventionModal();
        }
      } else {
        this.lowEngagementCount = 0;
      }

      await API.engagement.log({
        missionId: this.currentMission.id,
        emotion: result.emotion,
        score: result.score
      });
    }, 5000);
  },

  captureFrame() {
    const canvas = document.createElement('canvas');
    canvas.width = this.webcam.videoWidth;
    canvas.height = this.webcam.videoHeight;
    canvas.getContext('2d').drawImage(this.webcam, 0, 0);
    return canvas.toDataURL('image/jpeg');
  },

  showInterventionModal() {
    clearInterval(this.emotionInterval);
    const modal = document.getElementById('intervention-modal');
    modal.classList.remove('hidden');
  },

  async rewind() {
    this.video.currentTime = Math.max(0, this.video.currentTime - 30);
    this.closeModal();
    this.startEmotionDetection();
  }
};
```

---

### 4. Leaderboard (`pages/leaderboard.html`)

**Stitch Design Reference**: `dashboard_5/code.html`
- Trophy podium for top 3
- Glass card list for ranks 4-10
- Profile pictures with rank badges
- XP display with progress bars

---

### 5. Course Builder (Creator/Admin) (`pages/course-builder.html`)

**Stitch Design Reference**: `dashboard_10/code.html`
- Stepper sidebar (Curriculum → Content → Review)
- Draggable module/lesson cards
- Video upload buttons
- Challenge code editor integration

---

## Key Technical Decisions

### 1. Routing

**Option A: Multi-Page (Recommended)**
- Separate HTML files for each page
- Simple `window.location.href` navigation
- Natural browser back button support

**Option B: Hash-Based SPA**
- Single index.html
- `window.onhashchange` routing
- More complex but faster transitions

**Recommendation**: Start with Option A for simplicity.

---

### 2. Component Reusability

Since we don't have React components, use:

#### HTML Includes via JavaScript
```javascript
// assets/js/components.js
async function loadComponent(selector, template) {
  const response = await fetch(`/components/${template}.html`);
  const html = await response.text();
  document.querySelector(selector).innerHTML = html;
}

// Usage
await loadComponent('.sidebar', 'sidebar');
await loadComponent('.header', 'header');
```

#### Template Literals
```javascript
function MissionCard(mission) {
  return `
    <div class="mission-card glass-card" data-id="${mission.id}">
      <img src="${mission.thumbnailUrl}" alt="${mission.title}">
      <h3>${mission.title}</h3>
      <span class="difficulty">${mission.difficulty}</span>
      <button onclick="startMission(${mission.id})">Start Learning</button>
    </div>
  `;
}
```

---

### 3. Form Handling

```javascript
// assets/js/forms.js
function getFormData(form) {
  const formData = new FormData(form);
  return Object.fromEntries(formData.entries());
}

async function handleFormSubmit(form, handler) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = getFormData(form);

    try {
      await handler(data);
      showSuccess('Operation successful!');
    } catch (error) {
      showError(error.message);
    }
  });
}
```

---

### 4. Real-time Updates (Gamification)

```javascript
// assets/js/gamification.js
function updateXPBar(xp, level) {
  const xpForLevel = level * 1000;
  const progress = (xp % 1000) / 10;

  document.querySelector('.xp-fill').style.width = `${progress}%`;
  document.querySelector('.level-badge').textContent = `Level ${level}`;
  document.querySelector('.xp-text').textContent = `${xp % 1000} / 1000 XP`;

  if (progress === 0 && xp > 0) {
    showLevelUpAnimation(level);
  }
}

function showLevelUpAnimation(level) {
  const modal = document.getElementById('level-up-modal');
  modal.classList.add('active');
  modal.querySelector('.new-level').textContent = level;

  // Trigger confetti or particle effects
  setTimeout(() => modal.classList.remove('active'), 3000);
}
```

---

### 5. Video Player

**Option A: HTML5 Video + Custom Controls**
```javascript
// assets/js/video.js
const VideoPlayer = {
  init(videoElement) {
    this.video = videoElement;
    this.setupControls();
    this.setupKeyboardShortcuts();
    this.trackProgress();
  },

  setupControls() {
    // Play/Pause
    // Progress bar
    // Volume
    // Fullscreen
  },

  trackProgress() {
    setInterval(() => {
      const progress = (this.video.currentTime / this.video.duration) * 100;
      this.updateProgressUI(progress);

      // Send to backend
      API.missions.updateProgress({
        missionId,
        watchTime: this.video.currentTime,
        progress
      });
    }, 10000);
  }
};
```

**Option B: Video.js Library**
- More feature-rich
- Plugin ecosystem
- Larger bundle size

**Recommendation**: Start with HTML5 + custom controls for simplicity.

---

## Emotion Detection Migration

### Current React Implementation
- Uses `react-webcam` for capture
- Sends base64 frames to Flask API
- DeepFace returns emotion + confidence
- State triggers intervention modal

### Vanilla JS Implementation
```javascript
// assets/js/emotion.js
const EmotionDetection = {
  aiServiceUrl: 'http://localhost:5001',

  async analyzeFrame(base64Image) {
    const response = await fetch(`${this.aiServiceUrl}/analyze-emotion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Image })
    });

    if (!response.ok) {
      console.warn('AI service unavailable, using random values');
      return this.mockResult();
    }

    return response.json();
  },

  mockResult() {
    // Fallback when AI service is offline
    const emotions = ['happy', 'neutral', 'focused'];
    return {
      emotion: emotions[Math.floor(Math.random() * emotions.length)],
      confidence: 0.8 + Math.random() * 0.2,
      score: 0.6 + Math.random() * 0.4
    };
  },

  calculateEngagementScore(emotion, confidence) {
    const scores = {
      happy: 1.0,
      neutral: 0.6,
      focused: 0.9,
      confused: 0.3,
      frustrated: 0.2
    };
    return (scores[emotion] || 0.5) * confidence;
  }
};
```

---

## Migration Checklist

### Phase 1: Setup & Foundation (Week 1)
- [ ] Create `public/` folder structure
- [ ] Set up Express static file serving
- [ ] Create global CSS with design system variables
- [ ] Implement `Store` state management
- [ ] Implement `API` wrapper
- [ ] Create reusable HTML components

### Phase 2: Authentication (Week 1)
- [ ] Build login page with Stitch design
- [ ] Build register page
- [ ] Implement JWT token handling
- [ ] Add auth guards to protected pages
- [ ] Logout functionality

### Phase 3: Dashboard (Week 2)
- [ ] Migrate dashboard layout
- [ ] Build XP progress bar
- [ ] Build mission cards with prerequisites
- [ ] Implement streak display
- [ ] Add achievement badges
- [ ] User profile section

### Phase 4: Classroom & Video (Week 2-3)
- [ ] Build video player page
- [ ] Implement webcam capture
- [ ] Connect to AI service for emotion detection
- [ ] Build intervention modal
- [ ] Track watch time and progress
- [ ] Mission completion logic

### Phase 5: Leaderboard & Profile (Week 3)
- [ ] Build leaderboard page with trophy podium
- [ ] User profile page
- [ ] Achievement display
- [ ] Statistics visualization

### Phase 6: Admin Features (Week 4)
- [ ] Mission management
- [ ] User management
- [ ] Analytics dashboard
- [ ] Content moderation

### Phase 7: Polish & Testing (Week 4)
- [ ] Responsive design testing
- [ ] Cross-browser testing
- [ ] Performance optimization
- [ ] Accessibility audit
- [ ] Error handling
- [ ] Loading states

---

## Backend Changes Required

### 1. Static File Serving
```javascript
// server.js
app.use(express.static(path.join(__dirname, '../public')));

// SPA fallback (if using hash routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});
```

### 2. CORS Configuration
```javascript
// No changes needed if served from same origin
// If separate domains, add:
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### 3. Session Management
- Current JWT implementation works as-is
- No changes needed to auth middleware

---

## Deployment & Portability

### College Project Requirements
- **Portable**: Single folder with database
- **Offline-first**: Works without internet after initial setup
- **Easy Demo**: Copy to USB, run on any machine

### Updated Structure
```
eduquest-portable/
├── server/
│   ├── server.js
│   ├── package.json
│   └── eduquest.db          # SQLite database
├── public/                  # New HTML/CSS/JS frontend
├── ai-service/              # Optional Python service
└── README.md
```

### Running the Project
```bash
# Start backend
cd server
npm install
node seed.js    # Reset demo data
npm start       # Runs on port 5000

# Start AI service (optional)
cd ai-service
pip install -r requirements.txt
python app.py   # Runs on port 5001

# Access in browser
http://localhost:5000/pages/dashboard.html
```

---

## Pros & Cons of HTML/CSS/JS vs React

### Advantages
✅ **Simpler debugging** - No React DevTools needed
✅ **Faster initial load** - No React runtime overhead
✅ **Easier to understand** - Straightforward DOM manipulation
✅ **Better for learning** - Fundamental web technologies
✅ **No build step** - Edit CSS/HTML, refresh browser
✅ **Smaller bundle** - No 40KB+ React library

### Disadvantages
❌ **Manual DOM updates** - No virtual DOM diffing
❌ **No component system** - Must build your own patterns
❌ **State management** - Custom Store instead of Context
❌ **Form handling** - More verbose than React Hook Form
❌ **Routing** - Either multi-page or custom hash router
❌ **Type safety** - Need TypeScript separately (optional)

---

## Recommended Approach

### Incremental Migration
1. **Keep backend unchanged** - Express + SQLite works perfectly
2. **Build new frontend in `public/`** - Don't delete React code yet
3. **Migrate page by page** - Start with login, then dashboard
4. **Test in parallel** - Run both React and HTML versions
5. **Switch over when ready** - Delete `client/` folder once stable

### Feature Flags
```javascript
// Use localStorage to toggle between old/new
const useNewUI = localStorage.getItem('use_new_ui') === 'true';

if (useNewUI) {
  window.location.href = '/pages/dashboard.html';
} else {
  window.location.href = '/dashboard'; // React
}
```

---

## Next Steps

1. **Review this plan** with your team/instructor
2. **Confirm scope**: All features or MVP?
3. **Set up new folder structure** in `public/`
4. **Create global CSS** with Cobalt & Ivory variables
5. **Build first page**: Login (simplest, proves auth works)
6. **Test API integration** with vanilla fetch
7. **Iterate** through remaining pages

---

## Resources

### Design References
- `stitch/eduquest_elite_minimalist_dashboard_1/code.html` - Main dashboard
- `stitch/eduquest_elite_minimalist_dashboard_2/code.html` - Course catalog
- `stitch/eduquest_elite_minimalist_dashboard_5/code.html` - Leaderboard
- `stitch/eduquest_elite_minimalist_dashboard_10/code.html` - Course builder

### Current Code
- `client/src/api.js` - API patterns to replicate
- `client/src/context/GameContext.jsx` - State management reference
- `client/src/components/video/` - Emotion detection logic

---

**Last Updated**: 2026-02-04
**Status**: Draft - Awaiting Approval
**Estimated Timeline**: 4 weeks
