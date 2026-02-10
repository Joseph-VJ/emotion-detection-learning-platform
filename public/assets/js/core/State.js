/**
 * State Management System
 * Implements a simple Pub/Sub pattern for global state
 */

class StateStore {
    constructor(initialState = {}) {
        this.state = initialState;
        this.listeners = new Set();
    }

    // Get the entire state or a specific key
    get(key) {
        if (!key) return { ...this.state };
        return this.state[key];
    }

    // Set a specific top-level key
    set(key, value) {
        this.state[key] = value;
        this.notify();
        this.persist();
    }

    // Update nested property using dot notation (e.g., 'user.xp')
    update(path, value) {
        const keys = path.split('.');
        let obj = this.state;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!obj[keys[i]]) obj[keys[i]] = {};
            obj = obj[keys[i]];
        }
        
        obj[keys[keys.length - 1]] = value;
        this.notify();
        this.persist();
    }

    // Bulk update multiple keys
    patch(updates) {
        this.state = { ...this.state, ...updates };
        this.notify();
        this.persist();
    }

    // Subscribe to state changes
    subscribe(listener) {
        this.listeners.add(listener);
        // Return unsubscribe function
        return () => this.listeners.delete(listener);
    }

    // Notify all listeners of changes
    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }

    // Persist state to localStorage
    persist() {
        // Only persist specific parts of state if needed
        const persistableState = {
            user: this.state.user,
            theme: this.state.theme
        };
        localStorage.setItem('eduquest_state', JSON.stringify(persistableState));
    }

    // Load state from localStorage
    hydrate() {
        try {
            const saved = localStorage.getItem('eduquest_state');
            if (saved) {
                const parsed = JSON.parse(saved);
                this.state = { ...this.state, ...parsed };
                this.notify();
            }
        } catch (e) {
            console.error('Failed to hydrate state', e);
        }
    }
}

// Initial default state
const initialState = {
    user: null,
    isAuthenticated: false,
    theme: 'light',
    currentMission: null,
    gamification: {
        xp: 0,
        level: 1,
        streak: 0,
        xpToNextLevel: 1000
    },
    notifications: []
};

// Singleton instance
export const store = new StateStore(initialState);
