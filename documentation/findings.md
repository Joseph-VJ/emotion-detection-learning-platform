# Findings: EduQuest React → HTML/CSS/JS Migration

**Date**: 2025-02-04
**Project**: EduQuest Migration
**Objective**: Document all research, discoveries, and analysis

---

## Design System Analysis: Stitch "Cobalt & Ivory"

### Source Files Analyzed
- `stitch/eduquest_elite_minimalist_dashboard_1/code.html` - Main dashboard overview
- `stitch/eduquest_elite_minimalist_dashboard_2/code.html` - Course catalog
- `stitch/eduquest_elite_minimalist_dashboard_10/code.html` - Admin course builder

### Color Palette

```css
/* Primary - Cobalt Blue */
#0047AB    -- Cobalt (primary)
#002D62    -- Cobalt Dark
#4169E1    -- Cobalt Light

/* Background - Ivory */
#FFFFF0    -- Ivory (pure)
#FDFBF7    -- Ivory Canvas (main background)
#FFFFFF    -- Ivory Surface (cards)

/* Accent - Emerald */
#34D399    -- Emerald Soft
#10B981    -- Emerald Action
#059669    -- Emerald Dark

/* Text */
#1e293b    -- Slate 800 (primary text)
#0f172a    -- Slate 900 (headings)
#94a3b8    -- Slate 400 (secondary)
```

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 200, 300, 400, 500, 600, 700
- **Icons**: Material Symbols Outlined (Google Fonts)

### Glassmorphism System

```css
/* Glass Card */
.glass-card {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(0, 71, 171, 0.15);
    box-shadow: 0 4px 20px -5px rgba(0, 45, 98, 0.05);
}

/* Glass Panel (stronger) */
.glass-panel {
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(20px);
    border: 0.5px solid rgba(0, 71, 171, 0.15);
}
```

### Sidebar Design
- **Background**: Linear gradient `#00308F` → `#002D62`
- **Width**: 90px (mobile), 100px (desktop)
- **Border radius**: 24px
- **Shadow**: `4px 0 24px rgba(0, 45, 98, 0.15)`

### Custom Scrollbar
```css
width: 6px;
background: transparent;
thumb: #cbd5e1 → #0047AB (hover)
border-radius: 10px;
```

### Animations
- **Pulse effect**: 8s infinite alternate (decorative orbs)
- **Hover lifts**: `translateY(-2px)` to `translateY(-4px)`
- **Scale effects**: `scale(1.05)` on card hover
- **Transition timing**: `cubic-bezier(0.4, 0, 0.2, 1)`

---

## Current React Codebase Analysis

### Project Structure
```
client/src/
├── components/
│   ├── game/           # Gamification (XP, levels, achievements)
│   ├── video/          # Video player, webcam capture
│   ├── analytics/      # Charts, stats cards
│   ├── social/         # Friend cards, messages
│   ├── journal/        # Notes, tags
│   ├── shop/           # Items, inventory
│   └── layout/         # Sidebar, navigation
├── pages/              # Route components
├── context/            # React Context (GameContext)
├── lib/                # Utilities
└── main.jsx            # Entry point
```

### Key Dependencies

| Package | Version | Purpose | Replacement |
|---------|---------|---------|-------------|
| react | 19.2.0 | UI framework | Vanilla JS |
| react-dom | 19.2.0 | DOM rendering | DOM API |
| react-router-dom | - | Routing | Custom Router |
| axios | 1.13.4 | HTTP client | fetch API |
| react-webcam | 7.2.0 | Webcam | getUserMedia API |
| canvas-confetti | 1.9.4 | Celebrations | Keep (CDN) |
| framer-motion | 12.30.0 | Animations | CSS transitions |
| recharts | 3.7.0 | Charts | Chart.js (CDN) |
| embla-carousel-react | 8.6.0 | Carousel | Custom or Swiper |
| date-fns | 4.1.0 | Date formatting | Keep or vanilla |
| lucide-react | 0.563.0 | Icons | Material Symbols |

### State Management (GameContext)

**Current State Structure**:
```javascript
{
    user: {
        id, name, email,
        xp, level, xpToNextLevel,
        streak, dailyClaimed,
        totalWatchTime, missionsCompleted
    },
    currentMission: null,
    toasts: [],
    coins: 0,
    gems: 0,
    achievements: [],
    achievementProgress: {},
    dailyChallenges: [],
    weeklyChallenge: null,
    challengeProgress: {},
    inventory: [],
    equippedItems: {},
    // Modal states
    showLevelUp: false,
    levelUpData: {},
    showAchievement: false,
    achievementData: null,
    showStreakModal: false
}
```

**Migration Strategy**: Replace React Context with custom Pub/Sub store

---

## Backend API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login, returns JWT
- `POST /api/auth/forgotPassword` - Password reset

### Missions (Courses)
- `GET /api/missions` - Get all missions
- `GET /api/missions/:id` - Get single mission
- `GET /api/missions/subject/:subject` - Filter by subject

### Engagement
- `POST /api/engagement/log` - Log emotion data
- `GET /api/engagement/stats/:missionId` - Get stats for mission
- `GET /api/engagement/summary` - Get user engagement summary

### Health
- `GET /health` - Server health check

**Finding**: Backend is well-structured, no changes needed for migration.

---

## Component Complexity Assessment

### Low Complexity (Easy Migration)
- `Sidebar.jsx` - Static navigation
- `Header.jsx` - User info, notifications
- `StatCard.jsx` - Display stats
- `FriendCard.jsx` - Display friend info
- `NoteCard.jsx` - Display note

### Medium Complexity (Moderate Migration)
- `XPBar.jsx` - Animated progress bar
- `StreakFire.jsx` - Animated fire icon
- `Toast.jsx` - Notification system
- `VideoPlayer.jsx` - Video controls
- `WebcamCapture.jsx` - Camera permissions
- `LevelUpModal.jsx` - Modal + confetti

### High Complexity (Complex Migration)
- `GameContext.jsx` - Global state (→ StateStore)
- `Dashboard.jsx` - Many components, charts
- `Classroom.jsx` - Video + webcam + emotion detection
- `AdminMissionBuilder.jsx` - Drag-and-drop, forms
- `Analytics charts` - Recharts → Chart.js

**Recommendation**: Start with low complexity components to build momentum.

---

## Emotion Detection Flow

### Current Implementation
```
React Component
    ↓
react-webcam (capture every 5s)
    ↓
Base64 image
    ↓
POST to Flask AI Service (localhost:5001)
    ↓
DeepFace analyzes emotions
    ↓
Returns: { emotion, confidence, score }
    ↓
Calculate engagement score
    ↓
Track consecutive low scores
    ↓
If score < 0.3 for 2+ cycles → Intervention
    ↓
Pause video, show modal
    ↓
User chooses: Rewind 30s or Continue
    ↓
Log to backend (/api/engagement/log)
```

### Migration Notes
- `react-webcam` → `navigator.mediaDevices.getUserMedia()`
- Everything else stays the same
- Python AI service unchanged

---

## Gamification System Analysis

### XP System
- **Formula**: 1000 XP = 1 level
- **Level Up**: Automatic when XP >= xpToNextLevel
- **XP Sources**: Missions, challenges, achievements
- **Celebration**: Confetti + modal

### Achievement System
- **Storage**: JSON array in database
- **Progress**: Tracked in GameContext
- **Unlock**: Confetti + modal notification

### Streak System
- **Daily Login**: Extends streak
- **Warning**: Modal at 23 hours
- **Reset**: After 24 hours of inactivity
- **Visual**: Fire icon with animation

### Currency System
- **Coins**: Earned from challenges, missions
- **Gems**: Premium currency
- **Shop**: Purchase items, cosmetics
- **Inventory**: Equippable items

**Migration Strategy**: All logic can be preserved in vanilla JS services.

---

## Routing Analysis

### Current React Router Setup
```
/                          → Dashboard
/login                     → Login
/courses                   → CourseCatalog
/course/:id                → CourseDetail
/classroom/:id             → Classroom
/admin                     → AdminDashboard
/admin/users/:id           → AdminUserDetail
/admin/mission-builder     → AdminMissionBuilder
/social                    → SocialHub
/journal                   → LearningJournal
/analytics                 → PersonalAnalytics
/achievements              → Achievements
/leaderboard               → Leaderboard
/shop                      → RewardsShop
/minigames                 → MiniGames
/settings                  → Settings
/profile                   → Profile
/emotion-insights          → EmotionInsights
/daily-challenges          → DailyChallenges
```

### Migration Strategy
- Use HTML5 History API for clean URLs
- Implement custom router with route matching
- Support route parameters (e.g., `/course/:id`)
- Protected routes middleware for auth

---

## Third-Party Library Replacements

| React Library | Vanilla Replacement | CDN Link |
|--------------|---------------------|----------|
| axios | fetch API | (built-in) |
| react-router | Custom Router | - |
| react-webcam | getUserMedia | (built-in) |
| recharts | Chart.js | `cdn.jsdelivr.net/npm/chart.js` |
| framer-motion | CSS transitions | - |
| lucide-react | Material Symbols | `fonts.googleapis.com` |
| canvas-confetti | canvas-confetti | `cdn.jsdelivr.net/npm/canvas-confetti` |
| date-fns | date-fns or vanilla | `cdn.jsdelivr.net/npm/date-fns` |
| clsx | Template strings | - |
| tailwind-merge | Tailwind CDN | `cdn.tailwindcss.com` |

**Total External Dependencies (after migration)**: 4 CDNs
1. Tailwind CSS
2. Chart.js
3. canvas-confetti
4. Material Symbols (icons)
5. Inter (font)

---

## Performance Considerations

### Current React Build Size
- Estimated: ~500KB (minified)
- Includes: React, ReactDOM, router, all dependencies

### Estimated Vanilla JS Size
- Estimated: ~100KB (minified)
- Includes: All custom JS code

**Reduction**: ~80% smaller bundle

### Optimization Opportunities
1. **Lazy Loading**: Load page components on demand
2. **Code Splitting**: Separate admin files from student
3. **Image Optimization**: Use WebP format
4. **Debouncing**: Search inputs, scroll events
5. **Throttling**: Resize events, mousemove

---

## Accessibility Requirements

### From CLAUDE.md
> "Accessibility requirements (WCAG AA, reduced motion)"

### Current Features
- ✅ Keyboard navigation (partial)
- ❌ ARIA labels (missing)
- ❌ Focus indicators (partial)
- ❌ Reduced motion support (partial)
- ❌ Screen reader testing (not done)

### Migration Must-Haves
1. **Semantic HTML**: Use proper elements (nav, main, section)
2. **ARIA Labels**: All interactive elements
3. **Focus Management**: Visible focus indicators
4. **Keyboard Navigation**: Full functionality without mouse
5. **Reduced Motion**: `prefers-reduced-motion` media query
6. **Color Contrast**: WCAG AA compliance (4.5:1 for text)
7. **Alt Text**: All images have descriptions

---

## Potential Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Losing React DevTools | Medium | Use browser DevTools, console logging |
| State management complexity | High | Keep state store simple, document well |
| No TypeScript | Low | Use JSDoc comments for type hints |
| Webcam permissions | Medium | Test on different browsers, handle errors |
| AI service unavailable | Low | Graceful degradation, show warning |
| CORS issues | Medium | Configure backend CORS properly |
| Mobile compatibility | Medium | Test on real devices, responsive design |

---

## Questions for User

1. **Admin vs Student Routes**: Should we implement role-based routing (single login, different dashboards)?

2. **Offline Mode**: How important is offline mode? Should we cache API responses?

3. **Browser Support**: Do we need to support IE11? (Recommend: No, use modern browsers only)

4. **Analytics**: Should we keep all analytics charts or simplify for vanilla JS?

5. **Animations**: Are all framer-motion animations necessary? Can we simplify to CSS?

---

## Open Questions

- [ ] Confirm which Stitch dashboard designs to use for which pages
- [ ] Decide on hash-based vs History API routing
- [ ] Confirm if we need service worker for offline support
- [ ] Clarify admin features scope (full admin or simplified?)

---

## Next Research Topics

1. Chart.js documentation - prepare chart replacements
2. HTML5 History API - routing implementation
3. Web Components - consider for reusable components
4. Service Workers - offline capability
5. IndexedDB - local storage alternative for large datasets

---

*Last Updated: 2025-02-04*
*Researchers: Migration Planning Team*
