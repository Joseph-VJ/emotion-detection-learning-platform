/**
 * SPA Router
 * Handles navigation and component rendering
 */

export class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.rootElement = null; // Lazily set when render is called

        // Handle browser Back/Forward buttons
        window.addEventListener('popstate', (e) => {
            this.handleRoute(window.location.pathname);
        });

        // Intercept all link clicks for SPA navigation
        document.addEventListener('click', (e) => {
            // Check if target or parent has data-link attribute
            const link = e.target.closest('[data-link]');
            if (link) {
                e.preventDefault();
                this.navigate(link.href || link.getAttribute('href'));
            }
        });
    }

    addRoute(path, component) {
        this.routes.set(path, component);
    }

    navigate(path) {
        window.history.pushState(null, null, path);
        this.handleRoute(path);
    }

    async handleRoute(path) {
        // Simple exact match logic (can be extended for params)
        // For now, handling query params by stripping them
        const cleanPath = path.split('?')[0];

        let component = this.routes.get(cleanPath);

        // 404 Fallback
        if (!component) {
            component = this.routes.get('/404');
        }

        if (component) {
            this.currentRoute = cleanPath;
            await this.render(component);
        }
    }

    async render(component) {
        // Lazy init rootElement
        if (!this.rootElement) {
            this.rootElement = document.getElementById('app');
        }
        if (!this.rootElement) return;

        // Cleanup previous component if needed
        if (this.currentComponent && this.currentComponent.unmount) {
            this.currentComponent.unmount();
        }

        // Render new component
        // Expecting component to be a class or object with render() returning HTML string or Element
        this.rootElement.innerHTML = await component.render();

        // Post-render lifecycle hook (for attaching events)
        if (component.afterRender) {
            component.afterRender();
        }

        this.currentComponent = component;
    }
}

export const router = new Router();
