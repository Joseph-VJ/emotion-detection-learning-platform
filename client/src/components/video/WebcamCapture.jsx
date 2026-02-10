import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * WebcamCapture - Live webcam feed with emotion detection
 * Captures frames every 2 seconds and sends to AI
 */
export function WebcamCapture({ 
  onFrameCapture,
  isActive = true,
  className 
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [captureCount, setCaptureCount] = useState(0);

  // Capture frame function
  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas || !onFrameCapture) {
      console.log('❌ Cannot capture - missing refs');
      return;
    }

    // Check if video is playing
    if (video.readyState < 2) {
      console.log('⏳ Video not ready, readyState:', video.readyState);
      return;
    }

    try {
      const ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 240;
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = canvas.toDataURL('image/jpeg', 0.7);
      
      setCaptureCount(prev => prev + 1);
      console.log(`📸 Frame #${captureCount + 1} captured, sending to AI...`);
      
      onFrameCapture(imageData);
    } catch (err) {
      console.error('❌ Capture error:', err);
    }
  }, [onFrameCapture, captureCount]);

  // Start webcam on mount
  useEffect(() => {
    if (!isActive) return;

    let stream = null;
    let mounted = true;

    const initCamera = async () => {
      console.log('🎥 Initializing webcam...');
      
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 320 },
            height: { ideal: 240 },
            facingMode: 'user'
          } 
        });
        
        if (!mounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          
          video.onloadeddata = () => {
            console.log('✅ Webcam ready!');
            setIsStreaming(true);
            setError(null);
          };
        }
      } catch (err) {
        console.error('❌ Webcam error:', err);
        if (mounted) {
          setError('Camera access denied');
          setIsStreaming(false);
        }
      }
    };

    initCamera();

    return () => {
      mounted = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isActive]);

  // Start capture interval when streaming
  useEffect(() => {
    if (!isStreaming) {
      console.log('⏸️ Not streaming yet, waiting...');
      return;
    }

    if (!onFrameCapture) {
      console.log('⏸️ No onFrameCapture callback');
      return;
    }

    console.log('🚀 Starting live capture (every 2 seconds)...');
    
    // First capture after 500ms
    const firstCapture = setTimeout(() => {
      captureFrame();
    }, 500);
    
    // Then every 2 seconds
    intervalRef.current = setInterval(captureFrame, 2000);

    return () => {
      clearTimeout(firstCapture);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isStreaming, captureFrame, onFrameCapture]);

  return (
    <div className={cn('relative', className)}>
      <canvas ref={canvasRef} className="hidden" />

      <div className="relative w-48 h-36 bg-surface-1 rounded-lg overflow-hidden border-2 border-primary/50">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-danger p-2 text-center bg-danger/10">
            <AlertCircle className="w-8 h-8 mb-2" />
            <span className="text-xs">{error}</span>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            
            {/* Corner brackets */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1 left-1 w-4 h-4 border-l-2 border-t-2 border-primary" />
              <div className="absolute top-1 right-1 w-4 h-4 border-r-2 border-t-2 border-primary" />
              <div className="absolute bottom-1 left-1 w-4 h-4 border-l-2 border-b-2 border-primary" />
              <div className="absolute bottom-1 right-1 w-4 h-4 border-r-2 border-b-2 border-primary" />
            </div>

            {/* Status */}
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-bg-base/90 px-2 py-0.5 rounded">
              <Camera className="w-3 h-3 text-primary" />
              <span className="text-primary font-mono text-[10px]">
                {isStreaming ? 'SCANNING' : 'STARTING...'}
              </span>
            </div>

            {/* Capture counter */}
            {captureCount > 0 && (
              <div className="absolute bottom-1 right-1 text-[9px] text-success font-mono bg-bg-base/90 px-1.5 rounded">
                #{captureCount}
              </div>
            )}

            {/* Scanning animation */}
            {isStreaming && (
              <div 
                className="absolute left-0 right-0 h-0.5 bg-primary/70 animate-pulse"
                style={{
                  top: `${(captureCount * 20) % 100}%`,
                  boxShadow: '0 0 8px 2px rgba(var(--color-primary), 0.5)'
                }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
