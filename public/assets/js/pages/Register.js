import { AuthAPI } from '../core/API.js';
import { store } from '../core/State.js';
import { router } from '../core/Router.js';

export const Register = {
    render: () => {
        return `
        <div class="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-ivory-canvas">
            <!-- Background Elements -->
            <div class="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-cobalt-light/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div class="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-soft/10 rounded-full blur-[80px] pointer-events-none"></div>

            <div class="glass-card p-10 rounded-3xl w-full max-w-md relative z-10 animate-fade-in shadow-glass">
                <div class="text-center mb-8">
                     <div class="size-16 rounded-2xl bg-gradient-to-br from-cobalt to-cobalt-dark flex items-center justify-center mx-auto mb-6 shadow-lg shadow-cobalt/20">
                        <span class="material-symbols-outlined text-white text-3xl">school</span>
                    </div>
                    <h1 class="text-3xl font-display font-bold text-slate-800 tracking-tight">Create Account</h1>
                    <p class="text-slate-500 mt-2 font-light">Start your learning adventure today</p>
                </div>

                <form id="register-form" class="flex flex-col gap-5">
                    <div class="flex flex-col gap-1.5">
                        <label class="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Name</label>
                        <input type="text" id="name" required 
                            class="w-full px-5 py-3.5 rounded-xl bg-white border border-slate-200 focus:border-cobalt focus:ring-4 focus:ring-cobalt/10 transition-all outline-none text-slate-800 placeholder-slate-400 font-medium" 
                            placeholder="Alex Doe">
                    </div>

                    <div class="flex flex-col gap-1.5">
                        <label class="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Email</label>
                        <input type="email" id="email" required 
                            class="w-full px-5 py-3.5 rounded-xl bg-white border border-slate-200 focus:border-cobalt focus:ring-4 focus:ring-cobalt/10 transition-all outline-none text-slate-800 placeholder-slate-400 font-medium" 
                            placeholder="alex@example.com">
                    </div>
                    
                    <div class="flex flex-col gap-1.5">
                        <label class="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Password</label>
                        <input type="password" id="password" required 
                            class="w-full px-5 py-3.5 rounded-xl bg-white border border-slate-200 focus:border-cobalt focus:ring-4 focus:ring-cobalt/10 transition-all outline-none text-slate-800 placeholder-slate-400 font-medium" 
                            placeholder="Create a strong password">
                    </div>

                    <div id="error-message" class="hidden p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-100 text-center"></div>

                    <button type="submit" 
                        class="mt-4 w-full py-4 rounded-xl bg-gradient-to-r from-cobalt to-cobalt-dark text-white font-bold tracking-wide shadow-lg shadow-cobalt/25 hover:shadow-xl hover:shadow-cobalt/30 transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2">
                        <span>Get Started</span>
                        <span class="material-symbols-outlined text-lg">rocket_launch</span>
                    </button>
                    
                    <p class="text-center text-slate-500 text-sm mt-4">
                        Already have an account? <a href="/login" data-link class="text-cobalt font-bold hover:underline">Log in</a>
                    </p>
                </form>
            </div>
        </div>
        `;
    },

    afterRender: () => {
        const form = document.getElementById('register-form');
        const errorEl = document.getElementById('error-message');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = form.querySelector('button[type="submit"]');

            try {
                // Loading State
                btn.disabled = true;
                btn.innerHTML = `<span class="animate-spin material-symbols-outlined">progress_activity</span> Creating Account...`;
                errorEl.classList.add('hidden');

                const data = await AuthAPI.register({ name, email, password });

                // Store token & user
                localStorage.setItem('token', data.token);
                store.set('user', data.user);
                store.set('isAuthenticated', true);

                // Initial gamification state if needed
                store.patch({
                    gamification: { xp: 0, level: 1, streak: 0 }
                });

                // Redirect to dashboard
                router.navigate('/dashboard');

            } catch (error) {
                errorEl.textContent = error.message;
                errorEl.classList.remove('hidden');

                // Reset Button
                btn.disabled = false;
                btn.innerHTML = `<span>Get Started</span><span class="material-symbols-outlined text-lg">rocket_launch</span>`;
            }
        });
    }
};
