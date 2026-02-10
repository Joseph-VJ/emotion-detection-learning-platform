export class Sidebar {
    render() {
        return `
        <aside class="hidden md:flex flex-col w-[90px] lg:w-[100px] h-[calc(100vh-2rem)] m-4 rounded-[24px] sidebar-bg z-20 items-center py-8 gap-8 shrink-0 relative text-white">
            <div class="flex flex-col items-center gap-2 mb-4 cursor-pointer group">
                <div class="size-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/20 group-hover:bg-emerald-action transition-all duration-300">
                    <span class="material-symbols-outlined text-white" style="font-size: 24px;">school</span>
                </div>
            </div>
            
            <nav class="flex flex-col gap-6 w-full px-4 flex-1 items-center justify-center">
                <a href="/dashboard" data-link class="relative group flex items-center justify-center size-12 rounded-xl bg-white text-cobalt-dark shadow-lg cursor-pointer transition-all duration-300">
                    <span class="material-symbols-outlined filled">home</span>
                    <div class="absolute left-14 px-3 py-1.5 rounded bg-cobalt-dark text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">Overview</div>
                </a>
                
                <a href="/courses" data-link class="relative group flex items-center justify-center size-12 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-all duration-300">
                    <span class="material-symbols-outlined">auto_stories</span>
                    <div class="absolute left-14 px-3 py-1.5 rounded bg-cobalt-dark text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">Courses</div>
                </a>
                
                <a href="/community" data-link class="relative group flex items-center justify-center size-12 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-all duration-300">
                    <span class="material-symbols-outlined">groups</span>
                    <div class="absolute left-14 px-3 py-1.5 rounded bg-cobalt-dark text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">Community</div>
                </a>
                
                <a href="/leaderboard" data-link class="relative group flex items-center justify-center size-12 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-all duration-300">
                    <span class="material-symbols-outlined">monitoring</span>
                    <div class="absolute left-14 px-3 py-1.5 rounded bg-cobalt-dark text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">Progress</div>
                </a>
            </nav>
            
            <div class="mt-auto flex flex-col gap-6 items-center w-full px-4">
                <div class="relative group flex items-center justify-center size-12 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-all duration-300">
                    <span class="material-symbols-outlined">settings</span>
                </div>
                <div class="w-10 h-10 rounded-full bg-cover bg-center border-2 border-emerald-action shadow-md" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuDx2eR7ifynJ2KDqyMCJrA3_5I6hgCIfQP6mALX_1jzZGzDz9S6nEehWMJmGzKtOKqXIg5bN10Tm_L5LGQBT9wvQueJiWNPJ3jE5sOcosknILXyNXaDk4c_g2YemM-o578pRhb3jmaxu3ZBmNWjGWjPpgwcrCRE13jKd6ZDwy7O_CAK_ria1-XOB6EThB0oteRyznf9NmZx5GKmi9xSy6u9re7K32wM7QXA5x3hQ8zcZvoXjHtuuua6_tYYQk0HxFAnurGFltsUoBK4');"></div>
            </div>
        </aside>
        `;
    }
}
