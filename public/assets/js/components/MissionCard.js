export class MissionCard {
    constructor(mission) {
        this.mission = mission;
    }

    render() {
        // Mock progress for demo (if not present)
        const progress = this.mission.progress || 0;
        const statusClass = progress === 100 ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
            progress > 0 ? 'text-cobalt-600 bg-blue-50 border-blue-100' :
                'text-slate-500 bg-slate-50 border-slate-100';

        const statusText = progress === 100 ? 'Completed' :
            progress > 0 ? 'In Progress' : 'Not Started';

        return `
        <div class="glass-card glass-card-hover p-0 rounded-2xl flex flex-col h-full group cursor-pointer overflow-hidden" 
             onclick="window.location.href='/classroom?id=${this.mission.id}'">
            
            <!-- Thumbnail -->
            <div class="aspect-video w-full bg-slate-200 relative overflow-hidden">
                <img src="${this.mission.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop'}" 
                     class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                     alt="${this.mission.title}">
                
                <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                
                <div class="absolute bottom-3 left-3 flex items-center gap-2">
                     <span class="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider border border-white/10">
                        ${this.mission.category || 'General'}
                     </span>
                     <span class="flex items-center gap-1 text-white text-[10px] opacity-90">
                        <span class="material-symbols-outlined text-[12px]">schedule</span> 15m
                     </span>
                </div>
            </div>

            <!-- Content -->
            <div class="p-5 flex flex-col flex-1">
                <div class="flex justify-between items-start mb-2">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${statusClass}">
                        ${statusText}
                    </span>
                    <span class="text-xs font-bold text-cobalt bg-cobalt-subtle px-1.5 py-0.5 rounded text-center min-w-[30px]">+${this.mission.xp || 100}XP</span>
                </div>

                <h3 class="text-lg font-semibold text-slate-800 leading-tight mb-2 group-hover:text-cobalt transition-colors">
                    ${this.mission.title}
                </h3>
                
                <p class="text-sm text-slate-500 font-light line-clamp-2 mb-4">
                    ${this.mission.description || 'Master the fundamentals and level up your skills.'}
                </p>

                <!-- Progress Bar -->
                <div class="mt-auto">
                    <div class="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                        <span>Progress</span>
                        <span>${progress}%</span>
                    </div>
                    <div class="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full bg-emerald-action rounded-full transition-all duration-1000" style="width: ${progress}%"></div>
                    </div>
                </div>
            </div>
        </div>
        `;
    }
}
