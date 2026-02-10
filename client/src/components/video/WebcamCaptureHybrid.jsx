import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, AlertCircle, Zap, Brain, Wifi, WifiOff } from 'lucide-react';
import { cn } from '../../lib/utils';
import { analyzeEmotionJS, getDemoEmotion, detectSystemCapabilities } from '../../utils/jsEmotionDetection';
import axios from 'axios';

/**
 * WebcamCapture - Hybrid emotion detection with automatic fallback
 * Modes:
 * 1. Python AI Service (best accuracy, needs 6GB+ RAM)
 * 2. JavaScript Detection (good accuracy, works on 2GB RAM)
 * 3. Demo Mode (guaranteed smooth demo)
 */
export function WebcamCaptureHybrid({ 
  onEmotionDetected,
  isActive = true,
  className 
}) {
  // Validate required props
  if (typeof onEmotionDetected !== 'function') {
    console.error('WebcamCaptureHybrid: onEmotionDetected prop must be a function');
    return (
      <div className={cn('flex items-center justify-center bg-danger/10 border border-danger/30 rounded-lg p-4', className)}>
        <p className="text-danger text-sm">Configuration Error: Missing emotion callback</p>
      </div>
    );
  }
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const canvasInitialized = useRef(false);
  const demoGeneratorRef = useRef(null);
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [captureCount, setCaptureCount] = useState(0);
  
  // Detection mode state
  const [detectionMode, setDetectionMode] = useState('auto'); // auto, python, javascript, demo
  const [currentMode, setCurrentMode] = useState(null); // Actual active mode
  const [pythonAvailable, setPythonAvailable] = useState(false);
  const [systemCapabilities, setSystemCapabilities] = useState(null);
  
  // Performance metrics
  const [avgProcessingTime, setAvgProcessingTime] = useState(0);
  const [failureCount, setFailureCount] = useState(0);

  // Check Python AI service availability
  const checkPythonService = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5001/capabilities', { timeout: 2000 });
      const available = response.data.deepface_available && response.data.mediapipe_available;
      setPythonAvailable(available);
      return available;
    } catch (error) {
      console.log('🔌 Python AI service offline, using JavaScript detection');
      console.log('💡 Tip: Start Python service with: cd ai-service && python app.py');
      setPythonAvailable(false);
      return false;
    }
  }, []);

  // Detect system capabilities on mount
  useEffect(() => {
    const initCapabilities = async () => {
      const caps = await detectSystemCapabilities();
      setSystemCapabilities(caps);
      console.log('💻 System capabilities:', caps);
      
      // Check Python service availability
      const pythonOk = await checkPythonService();
      
      // Auto-select mode based on capabilities
      if (detectionMode === 'auto') {
        if (caps.recommendedMode === 'python' && pythonOk) {
          setCurrentMode('python');
        } else if (caps.recommendedMode === 'hybrid' && pythonOk) {
          setCurrentMode('python'); // Try Python first
        } else {
          setCurrentMode('javascript');
        }
      }
    };
    
    initCapabilities();
  }, [checkPythonService, detectionMode]);

  // Analyze frame with current detection mode
  const analyzeFrame = useCallback(async () => {
    const video = videoRef.current;
    
    if (!video || !onEmotionDetected) {
      return;
    }

    if (video.readyState < 2) {
      return;
    }

    const startTime = Date.now();

    try {
      let result;

      // DEMO MODE
      if (currentMode === 'demo') {
        result = getDemoEmotion();
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate processing
      }
      
      // JAVASCRIPT MODE
      else if (currentMode === 'javascript') {
        result = analyzeEmotionJS(video);
      }
      
      // PYTHON MODE (with JavaScript fallback)
      else if (currentMode === 'python') {
        try {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          
          // Initialize canvas size once
          if (!canvasInitialized.current) {
            canvas.width = 320;
            canvas.height = 240;
            canvasInitialized.current = true;
          }
          
          ctx.drawImage(video, 0, 0, 320, 240);
          
          const imageData = canvas.toDataURL('image/jpeg', 0.7);
          
          const response = await axios.post(
            'http://localhost:5001/analyze',
            { image: imageData },
            { timeout: 5000 }
          );
          
          if (response.data.success) {
            result = {
              success: true,
              emotion: response.data.emotion,
              learning_state: response.data.learning_state,
              confidence: response.data.confidence,
              engagement_score: response.data.engagement_score,
              needs_intervention: response.data.needs_intervention,
              method: response.data.detection_method,
              cached: response.data.cached
            };
            
            // Reset failure count on success
            setFailureCount(0);
          }
        } catch (pythonError) {
          console.warn('⚠️ Python service failed, falling back to JavaScript:', pythonError.message);
          
          // Fallback to JavaScript
          result = analyzeEmotionJS(video);
          result.method = 'javascript_fallback';
          
          // Track failures
          setFailureCount(prev => {
            const newCount = prev + 1;
            // Auto-switch to JS mode after 3 failures
            if (newCount >= 3) {
              console.log('🔄 Switching to JavaScript mode permanently');
              setCurrentMode('javascript');
              setPythonAvailable(false);
            }
            return newCount;
          });
        }
      }

      const processingTime = Date.now() - startTime;
      setAvgProcessingTime(prev => (prev * 0.8 + processingTime * 0.2)); // Moving average

      // Update capture count
      setCaptureCount(prev => prev + 1);

      // Notify parent component
      if (result && result.success !== false) {
        onEmotionDetected({
          ...result,
          processingTime,
          captureNumber: captureCount + 1,
          detectionMode: currentMode
        });
      }

    } catch (err) {
      console.error('❌ Analysis error:', err);
    }
  }, [currentMode, onEmotionDetected, captureCount, pythonAvailable, failureCount]);

  // Start webcam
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
          const errorMsg = err.name === 'NotAllowedError' 
            ? 'Camera access denied - Using demo mode'
            : err.name === 'NotFoundError'
            ? 'No camera found - Using demo mode'
            : 'Camera error - Using demo mode';
          setError(errorMsg);
          setIsStreaming(false);
          // Automatically switch to demo mode on webcam failure
          setCurrentMode('demo');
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

  // Reset canvas initialization when mode changes
  useEffect(() => {
    canvasInitialized.current = false;
  }, [currentMode]);

  // Start analysis interval
  useEffect(() => {
    if (!isStreaming || !currentMode) {
      return;
    }

    console.log(`🚀 Starting ${currentMode.toUpperCase()} detection...`);
    
    // First analysis after 500ms
    const firstCapture = setTimeout(() => {
      analyzeFrame();
    }, 500);
    
    // Adaptive interval based on mode
    const interval = currentMode === 'python' ? 3000 : 2000;
    intervalRef.current = setInterval(analyzeFrame, interval);

    return () => {
      clearTimeout(firstCapture);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isStreaming, currentMode, analyzeFrame]);

  // Mode indicator icon
  const getModeIcon = () => {
    switch (currentMode) {
      case 'python': return <Brain className="w-3 h-3" />;
      case 'javascript': return <Zap className="w-3 h-3" />;
      case 'demo': return <Camera className="w-3 h-3" />;
      default: return <Camera className="w-3 h-3" />;
    }
  };

  const getModeColor = () => {
    switch (currentMode) {
      case 'python': return 'text-blue-400';
      case 'javascript': return 'text-yellow-400';
      case 'demo': return 'text-cobalt';
      default: return 'text-primary';
    }
  };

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
              <span className={cn('transition-colors', getModeColor())}>
                {getModeIcon()}
              </span>
              <span className={cn('font-mono text-[10px] transition-colors', getModeColor())}>
                {isStreaming ? currentMode?.toUpperCase() || 'STARTING' : 'INIT'}
              </span>
              {pythonAvailable ? (
                <Wifi className="w-2.5 h-2.5 text-green-500" />
              ) : (
                <WifiOff className="w-2.5 h-2.5 text-gray-500" />
              )}
            </div>

            {/* Capture counter */}
            {captureCount > 0 && (
              <div className="absolute bottom-1 right-1 text-[9px] text-success font-mono bg-bg-base/90 px-1.5 rounded">
                #{captureCount}
              </div>
            )}

            {/* Performance indicator */}
            {avgProcessingTime > 0 && (
              <div className="absolute bottom-1 left-1 text-[8px] text-gray-400 font-mono bg-bg-base/90 px-1 rounded">
                {Math.round(avgProcessingTime)}ms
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

      {/* Mode switcher (for testing) */}
      <div className="mt-2 flex gap-1">
        <button
          onClick={() => setCurrentMode('python')}
          disabled={!pythonAvailable}
          className={cn(
            'px-2 py-0.5 text-[9px] rounded font-mono transition-colors',
            currentMode === 'python' 
              ? 'bg-blue-500 text-white' 
              : pythonAvailable
                ? 'bg-surface-1 hover:bg-surface-2'
                : 'bg-surface-1 opacity-30 cursor-not-allowed'
          )}
          title="Python AI (best accuracy, needs 6GB+ RAM)"
        >
          <Brain className="w-3 h-3 inline mr-0.5" />
          Python
        </button>
        
        <button
          onClick={() => setCurrentMode('javascript')}
          className={cn(
            'px-2 py-0.5 text-[9px] rounded font-mono transition-colors',
            currentMode === 'javascript' 
              ? 'bg-yellow-500 text-black' 
              : 'bg-surface-1 hover:bg-surface-2'
          )}
          title="JavaScript (good accuracy, works on 2GB RAM)"
        >
          <Zap className="w-3 h-3 inline mr-0.5" />
          JS
        </button>
        
        <button
          onClick={() => setCurrentMode('demo')}
          className={cn(
            'px-2 py-0.5 text-[9px] rounded font-mono transition-colors',
            currentMode === 'demo' 
              ? 'bg-cobalt text-white' 
              : 'bg-surface-1 hover:bg-surface-2'
          )}
          title="Demo Mode (guaranteed smooth demo)"
        >
          <Camera className="w-3 h-3 inline mr-0.5" />
          Demo
        </button>
      </div>
    </div>
  );
}
