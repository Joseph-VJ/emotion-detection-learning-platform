# 🎨 Frontend Design Specification: EduQuest (v4)

**Theme:** "Professional Playable" (Retro-Futuristic SaaS)
**Philosophy:** 70% Clean App Shell / 30% Game Layer
**Goal:** A portfolio-grade application that feels premium and trustworthy to examiners, but addictive and fun for users.

---

## 1. The Core Philosophy: The 70/30 Rule

To avoid the "childish/toy app" trap, strictly adhere to this ratio:

### 70% Clean (The "SaaS" Foundation)
*   **Structure:** Standard layouts (Sidebar + Top Nav), clear hierarchy, grid-based content.
*   **Surfaces:** Distinct "Card" layers with proper elevation and shadows.
*   **Typography:** High-readability sans-serif font (**Inter**) for 90% of text.
*   **Contrast:** WCAG AA compliant text colors (White/Gray on Dark).

### 30% Game (The "Play" Layer)
*   **Ambience:** Subtle background textures (grids/noise) that sit behind content.
*   **HUD:** A persistent top strip for "Player Stats" (XP, Level, Streak).
*   **Micro-interactions:** Small animations (toasts, bar fills, glows) for feedback.
*   **Typography:** Pixel font (**VT323**) only for numeric data, ranks, and titles.

---

## 2. Visual Design System

### A. Color Palette (Dark Mode Pro)
We use a sophisticated dark theme with "Elevation" logic rather than flat colors.

*   **Surfaces (Depth):**
    *   `--bg-base (#10141d)`: Deepest layer. Used for the viewport background.
    *   `--surface-1 (#1e222f)`: Interactive cards, sidebars.
    *   `--surface-2 (#242a3a)`: Floating elements (Modals, Toasts, Dropdowns).

*   **Accents:**
    *   **Primary:** `Indigo-600 (#4f46e5)` - Used for CTAs, Progress Bars.
    *   **Success:** `Emerald-500 (#10b981)` - "Online", "Completed", "Health High".
    *   **Warning:** `Amber-500 (#f59e0b)` - "Streak", "NPC Dialogue", "Rank S".
    *   **Danger:** `Red-500 (#ef4444)` - "Confusion", "Health Low", "Errors".

### B. Typography Strategy (90/10 Split)
*   **Primary Font (90%):** `Inter` (Local/Google Fonts).
    *   *Usage:* Body text, instructions, button labels, sidebars.
    *   *Why:* Ensures the app looks like professional software.
*   **Accent Font (10%):** `VT323` (Local/Google Fonts).
    *   *Usage:* "Level 5", "XP: 100/500", "Mission 01", "S-RANK".
    *   *Why:* Triggers nostalgia without hurting readability.

---

## 3. The "Game Layer" Components
These specific components constitute the "30%" game feel. They are overlay elements that do not disrupt the clean SaaS layout.

### A. Ambient "Holodeck" Background
A CSS-only effect that runs globally but subtly.
```css
.game-layer::before {
  content: "";
  position: absolute; inset: 0; pointer-events: none; z-index: 0;
  opacity: 0.04; /* Ultra-low opacity is key */
  background:
    repeating-linear-gradient(0deg, rgba(99,102,241,.35) 0 1px, transparent 1px 40px),
    repeating-linear-gradient(90deg, rgba(99,102,241,.25) 0 1px, transparent 1px 40px);
  mix-blend-mode: screen;
}
```

### B. The HUD Strip (Heads Up Display)
A sticky top bar that persists across "Student" views.
*   **Left:** "Command Deck" (Page Title).
*   **Right (The Game Loop):**
    *   **XP Bar:** Mini-version, always visible.
    *   **Streak Badge:** Fire icon + Number (Amber color).
    *   **Avatar:** User profile.
    *   **Daily Claim Button:** A micro-interaction button to claim daily rewards.

### C. The Quest Map (Dashboard Only)
Instead of a standard list, use a visual metaphor behind the cards.
*   **Implementation:** An SVG layer with `position: absolute` behind the card grid.
*   **Visuals:** Dotted connector lines (`stroke-dasharray`) connecting Mission 1 -> Mission 2 -> Mission 3.
*   **Logic:** Nodes glow (Green/Indigo) based on unlock status.

### D. The Dopamine Layer (Reward Toasts)
Never let a user action go unnoticed.
*   **Trigger:** Level Up, Mission Complete, Streak Extended, NPC Rewind used.
*   **Visual:** A floating "Toast" notification (Surface-2) with a gold icon.
*   **Content:** "+50 XP", "Knowledge Restored", "Streak Saved".

---

## 4. Screen-by-Screen Ratios

### Screen A: Login Portal (85% Clean / 15% Game)
*   **Goal:** Trust & Speed.
*   *Game Elements:* Just the Ambient Background and a "Terminal" style header.
*   *Clean Elements:* Standard centered form, clear inputs, "SaaS" style tab switcher.

### Screen B: Student Dashboard (65% Clean / 35% Game)
*   **Goal:** Progression & Choice.
*   *Game Elements:*
    *   Full HUD Strip.
    *   Background Quest Map (Connector lines).
    *   Animated "Daily Claim" button.
    *   Rank Badges on cards.
*   *Clean Elements:* Sidebar navigation, readable card text, standard grid layout.

### Screen C: The Classroom (70% Clean / 30% Game)
*   **Goal:** Focus & Flow.
*   *Game Elements:*
    *   "Cockpit" Brackets: CSS borders on the corners of the video player.
    *   Scanner: A "Scan Line" animation over the webcam feed.
    *   Health Bar: A prominent green/red bar for "Focus".
    *   NPC Intervention: The "Wizard" modal.
*   *Clean Elements:* Minimalist video controls, clean sidebar text, clear "Abort" button.

### Screen D: Admin Console (90% Clean / 10% Game)
*   **Goal:** Data density & Analysis.
*   *Game Elements:* Minimal. Status badges only.
*   *Clean Elements:* Dense data tables, standard headers, filtering tools. Looks like a generic analytics dashboard.

---

## 5. Professional Implementation Notes

### Accessibility (The "Professor Pleaser")
*   **Contrast:** All `Inter` body text must use `slate-200` or lighter on dark backgrounds to ensure >4.5:1 contrast.
*   **Color Blindness:** Never rely on color alone.
    *   *Bad:* Red dot for "Offline".
    *   *Good:* Red dot + Text "OFFLINE" + Alert Icon.
*   **Motion:** Use `prefers-reduced-motion` media queries to disable the "Scanner" and "Background Grid" animations for users who need it.

### Tech Stack Recommendations
*   **Framework:** React (Vite).
*   **Styling:** Tailwind CSS (Crucial for the opacity/layering utilities).
*   **Icons:** Lucide React (Clean, open-source).
*   **Fonts:** Local files for `Inter` and `VT323`.

---

## 6. Asset Checklist (Lucide Icons)
Do not download images. Use these vector icons to maintain the "Clean" aesthetic:
*   **Navigation:** `LayoutDashboard`, `Map`, `FileText`, `Settings`.
*   **Game:** `Zap` (Energy), `Flame` (Streak), `Shield` (Admin), `Terminal` (Code).
*   **Status:** `Lock` (Locked Mission), `CheckCircle` (Completed), `Activity` (Health), `Scan` (Webcam).
*   **Rewards:** `Gift` (Daily Claim), `Trophy` (Leaderboard).
