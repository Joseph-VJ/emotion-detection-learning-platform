export class XPBar {
    constructor(xp, level, xpToNextLevel) {
        this.xp = xp;
        this.level = level;
        this.xpToNextLevel = xpToNextLevel;
    }

    render() {
        const percentage = Math.min(100, (this.xp / this.xpToNextLevel) * 100);

        return `
        <div class="glass-card p-6 rounded-2xl mb-6">
            <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Level ${this.level}</span>
                <span class="text-xs font-bold text-cobalt tracking-wider">${this.xp} / ${this.xpToNextLevel} XP</span>
            </div>
            
            <div class="h-3 w-full bg-slate-100 rounded-full overflow-hidden relative">
                <div class="absolute inset-0 bg-white/20 z-10 w-full h-full bg-[url('/assets/images/shine.png')] bg-repeat-x opacity-30 animate-pulse"></div>
                <div class="h-full bg-gradient-to-r from-cobalt to-cobalt-light rounded-full transition-all duration-1000 ease-out" style="width: ${percentage}%"></div>
            </div>
            
            <div class="flex items-center justify-between mt-3">
                 <div class="flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-emerald-action text-sm">local_fire_department</span>
                    <span class="text-xs font-medium text-slate-500">3 Day Streak</span>
                 </div>
                 <div class="text-xs text-slate-400 font-light">Next Reward: <span class="text-cobalt font-medium">Gold Badge</span></div>
            </div>
        </div>
        `;
    }
}
