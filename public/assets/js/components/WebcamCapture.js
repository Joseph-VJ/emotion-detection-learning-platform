export class WebcamCapture {
    constructor(videoElement, onFrame) {
        this.video = videoElement;
        this.onFrame = onFrame;
        this.stream = null;
        this.interval = null;
    }

    async start() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }
            });
            this.video.srcObject = this.stream;

            // Wait for video to be ready before starting capture loop
            this.video.onloadedmetadata = () => {
                this.video.play();
                // Capture frame every 5 seconds
                this.interval = setInterval(() => {
                    this.captureFrame();
                }, 5000);
            };

        } catch (error) {
            console.error('Webcam error:', error);
            // Handle permission denied or no camera
        }
    }

    captureFrame() {
        if (!this.video || this.video.paused || this.video.ended) return;

        const canvas = document.createElement('canvas');
        canvas.width = this.video.videoWidth;
        canvas.height = this.video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(this.video, 0, 0);

        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        if (this.onFrame) {
            this.onFrame(base64);
        }
    }

    stop() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
        if (this.interval) {
            clearInterval(this.interval);
        }
    }
}
