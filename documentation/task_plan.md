# Task Plan: EduQuest React → HTML/CSS/JS Migration

**Project**: Migrate EduQuest from React to vanilla HTML/CSS/JS
**Design System**: Stitch "Cobalt & Ivory" templates
**Backend**: Keep Node.js + Express + SQLite (unchanged)
**Start Date**: 2025-02-04

---

## Goal

Migrate the entire EduQuest frontend from React 19 to vanilla HTML/CSS/JavaScript while:
1. Preserving ALL features (emotion detection, gamification, video player, auth)
2. Using the 11 Stitch dashboard designs as UI foundation
3. Maintaining compatibility with existing backend API
4. Creating an offline-first, portable college project

---

## Status Overview

| Phase | Status | Progress | Last Updated |
|-------|--------|----------|--------------|
| Phase 0: Planning | `in_progress` | 50% | 2025-02-04 |
| Phase 1: Foundation | `pending` | 0% | - |
| Phase 2: Authentication | `pending` | 0% | - |
| Phase 3: Dashboard & Courses | `pending` | 0% | - |
| Phase 4: Classroom & Video | `pending` | 0% | - |
| Phase 5: Gamification | `pending` | 0% | - |
| Phase 6: Admin Features | `pending` | 0% | - |
| Phase 7: Polish & Test | `pending` | 0% | - |

---

## Phase 0: Planning & Analysis

**Status**: `in_progress`

### Tasks
- [x] Analyze current React codebase structure
- [x] Review all 14 Stitch HTML designs
- [x] Document "Cobalt & Ivory" design system
- [x] Create migration guide (HTML_MIGRATION_GUIDE.md)
- [x] Create task_plan.md (this file)
- [ ] Create findings.md
- [ ] Get user approval on plan
- [ ] Set up new folder structure

### Key Decisions
- ✅ Keep backend unchanged (Node.js/Express/SQLite)
- ✅ Use Tailwind CSS via CDN (no build step)
- ✅ Implement custom state store (Pub/Sub pattern)
- ✅ Use hash-based or history API for SPA routing
- ✅ Replace axios with fetch API
- ✅ Use Chart.js instead of Recharts
- ✅ Keep canvas-confetti for celebrations

---

## Phase 1: Foundation Setup

**Status**: `pending`
**Estimated**: Week 1

### Tasks

#### 1.1 Project Structure
- [ ] Create `public/` folder for static assets
- [ ] Create `scripts/` folder (replaces `src/`)
- [ ] Create `scripts/core/` for core utilities
- [ ] Create `scripts/components/` for UI components
- [ ] Create `scripts/pages/` for page components
- [ ] Create `scripts/services/` for business logic
- [ ] Create `scripts/styles/` for CSS files

#### 1.2 Core Utilities
- [ ] Implement `scripts/core/State.js` - Global state store
- [ ] Implement `scripts/core/Router.js` - SPA routing
- [ ] Implement `scripts/core/API.js` - Fetch wrapper
- [ ] Implement `scripts/core/Utils.js` - Helper functions
- [ ] Implement `scripts/core/App.js` - Main app controller

#### 1.3 Entry Point
- [ ] Create `public/index.html` with Tailwind CDN
- [ ] Add Material Symbols Outlined font
- [ ] Add Inter font
- [ ] Create `scripts/styles/main.css` with design system variables
- [ ] Test Tailwind CDN is working

#### 1.4 Base Layout
- [ ] Build `Sidebar.js` component (from Stitch design)
- [ ] Build `Header.js` component
- [ ] Build `Navigation.js` component
- [ ] Create responsive breakpoints (mobile sidebar)

### Success Criteria
- [ ] `index.html` loads in browser at `http://localhost:5173`
- [ ] Sidebar displays with "Cobalt & Ivory" styling
- [ ] Router can navigate between routes
- [ ] State store updates trigger re-renders

---

## Phase 2: Authentication

**Status**: `pending`
**Estimated**: Week 1

### Tasks

#### 2.1 Login Page
- [ ] Build `Login.js` page component
- [ ] Use Stitch design aesthetic (glassmorphism cards)
- [ ] Email/password form with validation
- [ ] Connect to `/api/auth/login` endpoint
- [ ] Store JWT token in localStorage
- [ ] Update global state on successful login
- [ ] Redirect to dashboard

#### 2.2 Register Page
- [ ] Build `Register.js` page component
- [ ] Name, email, password, confirm password fields
- [ ] Client-side validation
- [ ] Connect to `/api/auth/register` endpoint
- [ ] Handle success/error responses

#### 2.3 Auth State Management
- [ ] Add `user` to global state
- [ ] Add `isAuthenticated` check
- [ ] Add `logout()` function
- [ ] Auto-redirect to login if not authenticated
- [ ] Persist auth state across page reloads

#### 2.4 Route Protection
- [ ] Implement middleware in Router.js
- [ ] Protect dashboard, classroom, admin routes
- [ ] Allow public access to login, register

### Success Criteria
- [ ] User can register new account
- [ ] User can login with valid credentials
- [ ] Invalid login shows error message
- [ ] Protected routes redirect to login
- [ ] Logout clears state and redirects

---

## Phase 3: Dashboard & Course Catalog

**Status**: `pending`
**Estimated**: Week 2

### Tasks

#### 3.1 Dashboard Page
- [ ] Build `Dashboard.js` page (Stitch design 1)
- [ ] Hero section with gradient background
- [ ] Stats cards (XP, Level, Streak, Missions)
- [ ] Progress charts (Chart.js)
- [ ] Continue learning section
- [ ] Daily challenges preview
- [ ] Recent activity feed

#### 3.2 Course Catalog
- [ ] Build `CourseCatalog.js` page (Stitch design 2)
- [ ] Course grid with glassmorphism cards
- [ ] Subject filter buttons (All, AI, Frontend, Backend, etc.)
- [ ] Search functionality
- [ ] Course cards with:
  - Thumbnail image
  - Difficulty badge
  - Duration
  - Instructor
  - Enroll button

#### 3.3 Course Detail Page
- [ ] Build `CourseDetail.js` page
- [ ] Course overview
- [ ] Learning objectives
- [ ] Prerequisites list
- [ ] Module/lesson list
- [ ] "Start Learning" button

#### 3.4 API Integration
- [ ] Fetch missions from `/api/missions`
- [ ] Fetch user progress from `/api/engagement/summary`
- [ ] Fetch user stats from `/api/user/profile`

### Success Criteria
- [ ] Dashboard displays user stats correctly
- [ ] Course catalog filters work
- [ ] Search returns matching courses
- [ ] Course detail page shows all info
- [ ] All data loads from backend API

---

## Phase 4: Classroom & Video Player

**Status**: `pending`
**Estimated**: Week 2-3

### Tasks

#### 4.1 Classroom Layout
- [ ] Build `Classroom.js` page
- [ ] Video player container
- [ ] Lesson navigation sidebar
- [ ] Course progress indicator
- [ ] Resources section

#### 4.2 Video Player Component
- [ ] Build `VideoPlayer.js` component
- [ ] HTML5 video element with custom controls
- [ ] Play/pause, volume, fullscreen
- [ ] Progress bar with seek
- [ ] Playback speed control

#### 4.3 Webcam Capture
- [ ] Build `WebcamCapture.js` component
- [ ] Request camera permissions
- [ ] Display live webcam feed
- [ ] Capture frame every 5 seconds
- [ ] Convert to base64

#### 4.4 Emotion Detection
- [ ] Build `EmotionService.js`
- [ ] Send frames to Python AI service (port 5001)
- [ ] Parse emotion response (happy, sad, angry, etc.)
- [ ] Calculate engagement score
- [ ] Track consecutive low-engagement frames

#### 4.5 Intervention System
- [ ] Build intervention modal component
- [ ] Pause video when confusion detected
- [ ] Show "You seem confused" message
- [ ] "Rewind 30s" button
- [ ] "Continue" button
- [ ] Resume video after choice

#### 4.6 Engagement Logging
- [ ] Log every emotion detection to `/api/engagement/log`
- [ ] Include missionId, emotion, score, timestamp
- [ ] Handle offline queue (if API unavailable)

### Success Criteria
- [ ] Video plays correctly in browser
- [ ] Webcam feed displays in corner
- [ ] Emotions are detected every 5 seconds
- [ ] Intervention modal appears when confused
- [ ] All engagement events logged to backend

---

## Phase 5: Gamification System

**Status**: `pending`
**Estimated**: Week 3

### Tasks

#### 5.1 XP System
- [ ] Build `XPBar.js` component
- [ ] Visual progress bar with percentage
- [ ] Level indicator
- [ ] XP to next level display
- [ ] Animated fill on XP gain

#### 5.2 Level Up System
- [ ] Build `LevelUpModal.js` component
- [ ] Trigger when XP threshold reached
- [ ] Display new level
- [ ] Show rank/tier (D, C, B, A, S, SS)
- [ ] Confetti celebration
- [ ] Close button to dismiss

#### 5.3 Streak System
- [ ] Build `StreakFire.js` component
- [ ] Fire icon with animation
- [ ] Display streak count
- [ ] "Streak at risk" warning at 23 hours
- [ ] Streak modal for claiming daily reward

#### 5.4 Achievement System
- [ ] Build `AchievementModal.js` component
- [ ] Achievement unlock notification
- [ ] Achievement grid page
- [ ] Progress tracking for each achievement
- [ ] Confetti celebration on unlock

#### 5.5 Currency & Shop
- [ ] Build `CurrencyDisplay.js` component
- [ ] Coins and gems display
- [ ] Build `RewardsShop.js` page
- [ ] Shop item cards
- [ ] Purchase functionality
- [ ] Inventory management

#### 5.6 Celebrations
- [ ] Import canvas-confetti CDN
- [ ] Trigger on level up
- [ ] Trigger on mission complete
- [ ] Trigger on achievement unlock
- [ ] Trigger on streak claim
- [ ] Check for `prefers-reduced-motion`

### Success Criteria
- [ ] XP bar updates in real-time
- [ ] Level up modal appears correctly
- [ ] Streak displays fire icon with count
- [ ] Achievements unlock with notification
- [ ] Currency displays correctly
- [ ] Celebrations trigger with confetti

---

## Phase 6: Admin Features

**Status**: `pending`
**Estimated**: Week 4

### Tasks

#### 6.1 Admin Dashboard
- [ ] Build `AdminDashboard.js` page (Stitch design 10)
- [ ] Overview stats (total users, courses, etc.)
- [ ] Recent activity feed
- [ ] Quick actions

#### 6.2 Mission Builder
- [ ] Build `AdminMissionBuilder.js` page
- [ ] Module/lesson editor
- [ ] Drag-and-drop reordering
- [ ] Video upload fields
- [ ] Metadata inputs (title, description, XP, difficulty)
- [ ] Prerequisite selection
- [ ] Save draft / Publish buttons

#### 6.3 User Management
- [ ] Build `AdminUserDetail.js` page
- [ ] User list with search
- [ ] Individual user profiles
- [ ] Edit user permissions
- [ ] View user progress/engagement

#### 6.4 Reports & Analytics
- [ ] Build `AdminReports.js` page
- [ ] Engagement charts (Chart.js)
- [ ] Emotion distribution pie chart
- [ ] Course completion rates
- [ ] Export to CSV functionality

### Success Criteria
- [ ] Admin can create/edit missions
- [ ] Admin can view all users
- [ ] Admin can see engagement reports
- [ ] All admin actions connect to backend API

---

## Phase 7: Polish & Testing

**Status**: `pending`
**Estimated**: Week 4-5

### Tasks

#### 7.1 Design Variations
- [ ] Apply all 11 Stitch dashboard designs
- [ ] Ensure consistent glassmorphism effects
- [ ] Verify "Cobalt & Ivory" color usage
- [ ] Check all hover states and transitions

#### 7.2 Responsive Design
- [ ] Test on mobile (320px - 768px)
- [ ] Test on tablet (768px - 1024px)
- [ ] Test on desktop (1024px+)
- [ ] Hamburger menu for mobile sidebar
- [ ] Touch-friendly button sizes

#### 7.3 Cross-Browser Testing
- [ ] Test on Chrome
- [ ] Test on Firefox
- [ ] Test on Safari
- [ ] Test on Edge
- [ ] Fix browser-specific bugs

#### 7.4 Performance
- [ ] Lazy load images
- [ ] Minify CSS/JS for production
- [ ] Optimize images (WebP format)
- [ ] Add loading skeletons
- [ ] Debounce search inputs

#### 7.5 Accessibility
- [ ] Add alt tags to all images
- [ ] Keyboard navigation (Tab, Enter, Escape)
- [ ] ARIA labels on interactive elements
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG AA
- [ ] Reduced motion support

#### 7.6 End-to-End Testing
- [ ] User registration flow
- [ ] User login flow
- [ ] Course enrollment
- [ ] Video playback
- [ ] Emotion detection
- [ ] Level up
- [ ] Admin mission creation
- [ ] Logout

### Success Criteria
- [ ] All features work on all browsers
- [ ] Site is responsive on all screen sizes
- [ ] Accessibility audit passes
- [ ] Lighthouse score > 90
- [ ] No console errors

---

## Errors Encountered

| Error | Attempt | Resolution | Date |
|-------|---------|------------|------|
| (None yet) | - | - | - |

---

## Design Decisions Log

| Decision | Date | Rationale |
|----------|------|-----------|
| Use vanilla JS instead of React | 2025-02-04 | Simpler for college project, no build tools |
| Keep backend unchanged | 2025-02-04 | Backend works well, no need to modify |
| Tailwind CDN instead of npm | 2025-02-04 | No build step, easier for demos |
| Custom state store | 2025-02-04 | Needed replacement for React Context |
| Hash-based routing | 2025-02-04 | Simpler than History API, works offline |

---

## Notes

- Always test in browser after each component
- Keep functions small and focused
- Follow the "Cobalt & Ivory" design system strictly
- Use existing backend API endpoints - no changes
- Document any deviations from this plan

---

## Next Steps

1. ✅ Complete planning documentation
2. ⏳ Get user approval on this plan
3. ⏳ Start Phase 1: Foundation Setup

---

*Last Updated: 2025-02-04*
