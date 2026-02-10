# EduQuest Frontend Migration - Quick Start

The EduQuest frontend has been successfully migrated from React to Vanilla HTML/CSS/JS with the "Cobalt & Ivory" design system. The backend has been updated to serve these static files directly.

## 🚀 How to Run

1.  **Start the Server**
    Open a terminal in the project root and run:
    ```bash
    cd server
    npm start
    ```
    *This will start the Express server on port 5000.*

2.  **Access the App**
    Open your browser and navigate to:
    [http://localhost:5000](http://localhost:5000)

## 📂 Project Structure

-   `public/` - Contains all frontend code (HTML, CSS, JS)
    -   `index.html` - Single entry point
    -   `assets/css/` - Global styles (`main.css`)
    -   `assets/js/core/` - Core logic (`App.js`, `Router.js`, `State.js`, `API.js`)
    -   `assets/js/pages/` - Page components (`Login.js`, `Dashboard.js`, `Classroom.js`)
    -   `assets/js/components/` - UI components (`Sidebar.js`, `VideoPlayer.js`, `XPBar.js`)

## ✨ Key Features

-   **Zero Build Step**: No `npm run build` needed for frontend changes. Just edit files in `public/` and refresh.
-   **Offline Ready**: All design assets (CSS/JS) are local.
-   **SPA Routing**: Custom lightweight router handles navigation without page reloads.
-   **Design System**: Implements the Stitch "Cobalt & Ivory" aesthetic with Glassmorphism.

## ⚠️ Notes

-   The legacy React client code is still in `client/` but is no longer used by the server. You can safely delete it if satisfied with the migration.
-   Emotion detection is simulated in `VideoPlayer.js` until the Python AI service is connected.
