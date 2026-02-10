import { Sidebar } from '../components/Sidebar.js';
import { VideoPlayer } from '../components/VideoPlayer.js';
import { MissionsAPI } from '../core/API.js';

export const Classroom = {
    render: async () => {
        const sidebar = new Sidebar();

        // Get Mission ID from URL (simple query param extraction)
        // Router might abstract this, but accessing window.location directly is safe here
        const params = new URLSearchParams(window.location.search);
        const missionId = params.get('id') || 1; // Default to 1

        // Mock Mission Data (Replace with API call)
        // const mission = await MissionsAPI.getById(missionId);
        const mission = {
            id: missionId,
            title: 'Intro to Algorithms',
            description: 'Learn the basics of algorithmic thinking and problem solving.',
            thumbnail: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&auto=format&fit=crop',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' // Public sample video
        };

        // We need to instantiate VideoPlayer to call its render, but render() returns string string.
        // We'll attach it in afterRender.
        // For render string, we can just place a container.

        return `
        <div class="relative flex h-full w-full overflow-hidden bg-ivory-canvas">
            ${sidebar.render()}

            <main class="flex-1 h-full overflow-y-auto relative z-10 p-6 md:p-8 scroll-smooth">
                <div class="max-w-6xl mx-auto flex flex-col gap-8 pb-20">
                     <!-- Header -->
                    <header class="flex items-center justify-between w-full py-2 mb-2">
                         <div class="flex items-center gap-3 pl-2">
                             <a href="/dashboard" data-link class="text-slate-400 font-medium tracking-wide text-sm hover:text-cobalt transition-colors">Dashboard</a>
                            <span class="text-slate-300 text-xs material-symbols-outlined" style="font-size: 14px;">chevron_right</span>
                            <span class="text-cobalt-dark font-semibold tracking-wide text-sm truncate max-w-[200px]">${mission.title}</span>
                        </div>
                    </header>
                    
                    <!-- Video Section -->
                    <section id="video-container" class="w-full">
                        <!-- VideoPlayer will render here -->
                    </section>

                    <!-- Content & Notes -->
                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div class="lg:col-span-2 flex flex-col gap-6">
                            <div class="glass-card p-8 rounded-2xl">
                                <h1 class="text-3xl font-bold text-slate-800 mb-4">${mission.title}</h1>
                                <p class="text-slate-600 leading-relaxed">${mission.description}</p>
                            </div>
                        </div>
                        
                        <div class="lg:col-span-1">
                             <div class="glass-card p-6 rounded-2xl h-full">
                                <h3 class="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Notes</h3>
                                <textarea class="w-full h-[200px] bg-transparent border-none focus:ring-0 resize-none text-slate-600 placeholder-slate-400" placeholder="Type your notes here..."></textarea>
                            </div>
                        </div>
                    </div>

                </div>
            </main>
        </div>
        `;
    },

    afterRender: () => {
        const container = document.getElementById('video-container');

        // Re-create mission object or pass it (in a real app, store simple state)
        const params = new URLSearchParams(window.location.search);
        const missionId = params.get('id') || 1;

        const mission = {
            id: missionId,
            thumbnail: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&auto=format&fit=crop',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
        };

        const player = new VideoPlayer(container, mission);
        container.innerHTML = player.render();
        player.afterRender();

        // Cleanup on navigate away (Router needs to handle unmounting, but we can do a simple global tracker if needed)
        // storing player instance to global or element for cleanup
        container._component = player;
    },

    unmount: () => {
        const container = document.getElementById('video-container');
        if (container && container._component) {
            container._component.cleanup();
        }
    }
};
