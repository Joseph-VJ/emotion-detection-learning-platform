import React, { useRef, useState, useEffect, forwardRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, SkipBack, SkipForward, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * VideoPlayer - Video player with cockpit brackets
 * Used in the Classroom screen
 * Now supports ref forwarding for parent control
 */
export const VideoPlayer = forwardRef(function VideoPlayer({ 
  src,
  onTimeUpdate,
  onPause,
  onPlay,
  className 
}, ref) {
  const localRef = useRef(null);
  const videoRef = ref || localRef; // Use forwarded ref if provided, otherwise local
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setProgress((video.currentTime / video.duration) * 100);
      onTimeUpdate?.(video.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      setVideoError(false);
    };

    const handleError = () => {
      console.warn('Video load failed:', src);
      setVideoError(true);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
    };
  }, [onTimeUpdate, src]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        onPause?.();
      } else {
        videoRef.current.play();
        onPlay?.();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = pos * videoRef.current.duration;
    }
  };

  const skip = (seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className={cn('relative group', className)}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Cockpit Frame */}
      <div className="cockpit-frame">
        {videoError ? (
          <div className="w-full aspect-video bg-surface-1 rounded-lg flex flex-col items-center justify-center text-text-muted">
            <AlertCircle className="w-16 h-16 mb-4 text-warning" />
            <p className="text-center px-4">
              Video file not found
            </p>
            <p className="text-sm text-text-muted mt-2">
              Please add {src} to client/public/ folder
            </p>
            <button
              onClick={() => setVideoError(false)}
              className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={src}
            className="w-full aspect-video bg-surface-1 rounded-lg"
            onClick={togglePlay}
          />
        )}
      </div>

      {/* Controls Overlay */}
      <div className={cn(
        'absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg-base/90 to-transparent p-4 transition-opacity duration-300',
        showControls ? 'opacity-100' : 'opacity-0'
      )}>
        {/* Progress Bar */}
        <div 
          className="w-full h-1 bg-surface-2 rounded-full mb-4 cursor-pointer"
          onClick={handleSeek}
        >
          <div 
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => skip(-30)}
              className="p-2 rounded-lg hover:bg-surface-2 text-text-muted transition-colors"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            
            <button
              onClick={togglePlay}
              className="p-3 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            
            <button
              onClick={() => skip(30)}
              className="p-2 rounded-lg hover:bg-surface-2 text-text-muted transition-colors"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            <button
              onClick={toggleMute}
              className="p-2 rounded-lg hover:bg-surface-2 text-text-muted transition-colors ml-2"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-pixel text-sm text-text-muted">
              {formatTime(videoRef.current?.currentTime || 0)} / {formatTime(duration)}
            </span>
            
            <button className="p-2 rounded-lg hover:bg-surface-2 text-text-muted transition-colors">
              <Maximize className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Center Play Button (when paused) */}
      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-bg-base/30 transition-opacity"
        >
          <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center hover:bg-primary transition-colors">
            <Play className="w-8 h-8 text-white ml-1" />
          </div>
        </button>
      )}
    </div>
  );
});
