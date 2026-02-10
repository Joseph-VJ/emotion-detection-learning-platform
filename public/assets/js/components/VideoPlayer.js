import { WebcamCapture } from './WebcamCapture.js';
import { api } from '../core/API.js';

export class VideoPlayer {
    constructor(container, mission) {
        this.container = container;
        this.mission = mission;
        this.webcam = null;
        this.confusionCount = 0;
    }

    render() {
        return `
        <div class="relative w-full aspect-video bg-black rounded-2xl overflow-hidden group shadow-2xl">
            <!-- Main Video -->
            <video id="main-video" class="w-full h-full object-cover" poster="${this.mission.thumbnail}">
                <source src="${this.mission.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}" type="video/mp4">
            </video>

            <!-- Custom Controls Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <!-- Progress Bar -->
                <div class="w-full h-1.5 bg-white/20 rounded-full cursor-pointer mb-4 hover:h-2 transition-all">
                    <div id="video-progress" class="h-full bg-emerald-action rounded-full w-0 relative">
                        <div class="absolute right-0 top-1/2 -translate-y-1/2 size-3 bg-white rounded-full shadow-lg scale-0 group-hover:scale-100 transition-transform"></div>
                    </div>
                </div>

                <div class="flex items-center justify-between text-white">
                    <div class="flex items-center gap-4">
                        <button id="play-pause-btn" class="hover:text-emerald-action transition-colors">
                            <span class="material-symbols-outlined text-3xl">play_arrow</span>
                        </button>
                        <div class="flex items-center gap-2 text-sm font-medium">
                            <span id="current-time">00:00</span> / <span id="duration">00:00</span>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-4">
                         <div class="flex items-center gap-2">
                             <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                             <span class="text-xs font-mono uppercase tracking-widest text-white/50">Emotion Detection Active</span>
                         </div>
                        <button id="fullscreen-btn" class="hover:text-emerald-action transition-colors">
                            <span class="material-symbols-outlined text-2xl">fullscreen</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Webcam (Hidden or PIP) -->
            <div class="absolute top-4 right-4 w-32 aspect-video bg-black rounded-lg border border-white/20 overflow-hidden shadow-lg hidden md:block">
                <video id="webcam-video" class="w-full h-full object-cover transform scale-x-[-1]" autoplay muted playsinline></video>
            </div>

            <!-- Intervention Modal -->
            <div id="intervention-modal" class="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center hidden animate-fade-in">
                <div class="glass-card p-8 rounded-2xl max-w-sm w-full text-center border-cobalt/30">
                    <div class="size-16 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
                        <span class="material-symbols-outlined text-3xl">psychology_alt</span>
                    </div>
                    <h3 class="text-xl font-bold text-slate-800 mb-2">Feeling Confused?</h3>
                    <p class="text-slate-500 mb-6 text-sm">We detected some confusion. Would you like to review the last concept?</p>
                    
                    <div class="flex gap-3 justify-center">
                        <button id="rewind-btn" class="px-5 py-2.5 rounded-xl bg-cobalt text-white font-medium text-sm hover:bg-cobalt-dark transition-colors">
                            Rewind 30s
                        </button>
                        <button id="continue-btn" class="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-medium text-sm hover:bg-slate-200 transition-colors">
                            I'm Good
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;
    }

    afterRender() {
        this.video = document.getElementById('main-video');
        const playBtn = document.getElementById('play-pause-btn');
        const webcamVideo = document.getElementById('webcam-video');

        // Video Controls
        playBtn.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('timeupdate', () => this.updateProgress());

        // Webcam Init
        this.webcam = new WebcamCapture(
            webcamVideo,
            this.handleFrame.bind(this)
        );
        this.webcam.start();

        // Intervention Buttons
        document.getElementById('rewind-btn').addEventListener('click', () => this.rewind());
        document.getElementById('continue-btn').addEventListener('click', () => this.dismissIntervention());
    }

    togglePlay() {
        if (this.video.paused) {
            this.video.play();
            document.querySelector('#play-pause-btn span').textContent = 'pause';
        } else {
            this.video.pause();
            document.querySelector('#play-pause-btn span').textContent = 'play_arrow';
        }
    }

    updateProgress() {
        const percent = (this.video.currentTime / this.video.duration) * 100;
        document.getElementById('video-progress').style.width = `${percent}%`;

        // Update timestamps (simplified)
        const format = (s) => new Date(s * 1000).toISOString().substr(14, 5);
        document.getElementById('current-time').textContent = format(this.video.currentTime);
        document.getElementById('duration').textContent = format(this.video.duration || 0);
    }

    async handleFrame(base64Image) {
        // Mock Emotion Analysis (since we don't have the backend running yet)
        // In real app: const result = await api.post('/analyze-emotion', { image: base64Image });

        // Simulating random confusion for demo
        const isConfused = Math.random() < 0.1; // 10% chance

        if (isConfused) {
            this.confusionCount++;
            console.log('Confusion detected:', this.confusionCount);

            if (this.confusionCount >= 2) {
                this.showIntervention();
                this.confusionCount = 0;
            }
        } else {
            // Decay confusion
            this.confusionCount = Math.max(0, this.confusionCount - 1);
        }
    }

    showIntervention() {
        this.video.pause();
        document.getElementById('intervention-modal').classList.remove('hidden');
    }

    rewind() {
        this.video.currentTime = Math.max(0, this.video.currentTime - 30);
        this.video.play();
        this.dismissIntervention();
    }

    dismissIntervention() {
        document.getElementById('intervention-modal').classList.add('hidden');
        if (this.video.paused) this.video.play();
    }

    cleanup() {
        if (this.webcam) this.webcam.stop();
    }
}
