import { router } from './Router.js';
import { store } from './State.js';

// Import Pages (We will create these next)
import { Login } from '../pages/Login.js';
import { Register } from '../pages/Register.js';
import { Dashboard } from '../pages/Dashboard.js';
import { Classroom } from '../pages/Classroom.js';

// Import Components
import { Sidebar } from '../components/Sidebar.js';

class App {
    async init() {
        console.log('Initializing EduQuest...');

        // Initialize State
        store.hydrate();

        // Register Routes
        router.addRoute('/', Dashboard); // Default to Dashboard for now
        router.addRoute('/login', Login);
        router.addRoute('/register', Register);
        router.addRoute('/dashboard', Dashboard);
        router.addRoute('/classroom', Classroom);

        // 404 Page (Inline for now)
        router.addRoute('/404', {
            render: () => `<div class="p-10 text-center"><h1>404 - Page Not Found</h1></div>`
        });

        // Initialize Global Components (if not handled within pages)
        // For a dashboard layout, the Sidebar usually wraps content.
        // We might handle this in the Page components themselves or a Layout component.

        // Check Auth on initial load
        const token = localStorage.getItem('token');
        const path = window.location.pathname;

        if (!token && path !== '/login' && path !== '/register') {
            // Redirect to login if not authenticated
            // window.history.replaceState(null, null, '/login');
            // router.handleRoute('/login');
            console.log('No token found, redirected would happen here normally.');
        }

        // Handle initial current route
        router.handleRoute(window.location.pathname);
    }
}

const app = new App();
document.addEventListener('DOMContentLoaded', () => app.init());
