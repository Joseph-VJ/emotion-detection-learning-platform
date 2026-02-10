import { Sidebar } from '../components/Sidebar.js';
import { XPBar } from '../components/XPBar.js';
import { MissionCard } from '../components/MissionCard.js';
import { store } from '../core/State.js';

export const Dashboard = {
    render: async () => {
        const sidebar = new Sidebar();
        const user = store.get('user') || { name: 'Explorer' };

        // Mock Data for now (replace with API call later)
        const mockMissions = [
            { id: 1, title: 'Intro to Algorithms', category: 'Logic', xp: 150, progress: 100, thumbnail: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&auto=format&fit=crop' },
            { id: 2, title: 'Advanced CSS Layouts', category: 'Design', xp: 200, progress: 45, thumbnail: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&auto=format&fit=crop' },
            { id: 3, title: 'React Hooks Mastery', category: 'Frontend', xp: 300, progress: 0, thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop' }
        ];

        // Gamification Data
        const gamification = store.get('gamification') || { xp: 1250, level: 2, streak: 5 };
        const xpBar = new XPBar(gamification.xp, gamification.level, gamification.level * 1000);

        // Render Missions
        const missionsHtml = mockMissions.map(m => new MissionCard(m).render()).join('');

        return `
        <div class="relative flex h-full w-full overflow-hidden bg-ivory-canvas">
            <!-- Sidebar -->
            ${sidebar.render()}

            <!-- Main Content Area -->
            <main class="flex-1 h-full overflow-y-auto relative z-10 p-6 md:p-8 scroll-smooth">
        <div class="max-w-[1440px] mx-auto flex flex-col gap-8 pb-20">

            <!-- Header -->
            <header class="flex items-center justify-between w-full py-2 mb-2">
                <div class="flex items-center gap-3 pl-2">
                    <span class="text-slate-400 font-medium tracking-wide text-sm">Dashboard</span>
                    <span class="text-slate-300 text-xs material-symbols-outlined" style="font-size: 14px;">chevron_right</span>
                    <span class="text-cobalt-dark font-semibold tracking-wide text-sm">Overview</span>
                </div>
                <div class="flex items-center gap-4 pr-2">
                    <button class="size-11 rounded-full bg-white flex items-center justify-center text-cobalt-dark hover:bg-cobalt-subtle transition-colors relative border border-cobalt-subtle shadow-sm">
                        <span class="material-symbols-outlined text-[20px]">notifications</span>
                        <span class="absolute top-3 right-3.5 size-2 rounded-full bg-emerald-action border border-white"></span>
                    </button>
                </div>
            </header>

            <!-- Hero Section -->
            <section class="relative w-full rounded-[32px] overflow-hidden group shadow-lg shadow-cobalt-dark/5 min-h-[380px] flex items-center bg-white border border-cobalt-subtle">
                <div class="absolute inset-0 bg-gradient-to-br from-[#002D62] via-[#0047AB] to-[#FDFBF7] z-0"></div>
                <div class="relative z-10 p-10 text-white">
                    <h1 class="text-4xl md:text-5xl font-light leading-[1.1] tracking-tight">
                        Welcome back,<br />
                        <span class="font-bold">${user.name || 'Explorer'}.</span>
                    </h1>
                    <p class="text-blue-100 text-lg font-light mt-4 max-w-lg">
                        Your journey continues. Ready to tackle the next challenge?
                    </p>
                    <button class="mt-8 h-12 px-8 rounded-full bg-emerald-action hover:bg-emerald-600 text-white shadow-lg font-medium flex items-center gap-2 transition-all">
                        <span>Continue Learning</span>
                        <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                </div>
            </section>

            <!-- Content Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-8">
                    <h2 class="text-xl font-light text-slate-800 mb-6">Your Courses</h2>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${missionsHtml}
                    </div>
                </div>
                <div class="lg:col-span-4">
                    <h2 class="text-xl font-light text-slate-800 mb-6">Stats</h2>
                    ${xpBar.render()}

                    <div class="glass-card p-6 rounded-2xl">
                        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Achievements</h3>
                        <div class="flex gap-4">
                            <div class="size-12 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center border border-yellow-200">
                                <span class="material-symbols-outlined">emoji_events</span>
                            </div>
                            <div class="size-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center border border-purple-200">
                                <span class="material-symbols-outlined">psychology</span>
                            </div>
                            <div class="size-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border-dashed border-2 border-slate-200">
                                <span class="text-xs">?</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    </main>
        </div>
        `;
    },

    afterRender: () => {
        // Init logic for dashboard
        console.log('Dashboard rendered');
    }
};
