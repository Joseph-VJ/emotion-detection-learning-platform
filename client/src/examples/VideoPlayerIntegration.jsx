// Example: How to integrate hybrid emotion detection into your video player

import React, { useState, useRef } from 'react';
import { WebcamCaptureHybrid } from '../components/video/WebcamCaptureHybrid';

export function VideoPlayerWithEmotion() {
  const videoRef = useRef(null);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [showIntervention, setShowIntervention] = useState(false);
  const [emotionHistory, setEmotionHistory] = useState([]);

  // Handle emotion detection results
  const handleEmotionDetected = (result) => {
    console.log('🎭 Emotion detected:', result);

    // Update current emotion display
    setCurrentEmotion({
      emotion: result.emotion,
      learningState: result.learning_state,
      confidence: result.confidence,
      mode: result.detectionMode
    });

    // Log to history
    setEmotionHistory(prev => [...prev, {
      timestamp: Date.now(),
      emotion: result.emotion,
      confidence: result.confidence,
      method: result.method
    }].slice(-10)); // Keep last 10

    // CRITICAL: Trigger intervention if needed
    if (result.needs_intervention) {
      console.log('🚨 Intervention needed!');
      
      // Pause video
      if (videoRef.current) {
        videoRef.current.pause();
      }

      // Show intervention modal
      setShowIntervention(true);

      // Save to database
      saveInterventionLog({
        emotion: result.emotion,
        confidence: result.confidence,
        videoTimestamp: videoRef.current?.currentTime || 0,
        detectionMode: result.detectionMode
      });
    }
  };

  const saveInterventionLog = async (data) => {
    try {
      await fetch('/api/interventions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Failed to save intervention:', error);
    }
  };

  const closeIntervention = () => {
    setShowIntervention(false);
    
    // Resume video
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  return (
    <div className="flex gap-4 p-4">
      {/* Video Player */}
      <div className="flex-1">
        <video
          ref={videoRef}
          src="/videos/lesson.mp4"
          controls
          className="w-full rounded-lg"
        />

        {/* Emotion Overlay */}
        {currentEmotion && (
          <div className="mt-2 p-3 bg-surface-1 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-gray-400">Current State:</span>
                <span className="ml-2 text-lg font-bold text-primary">
                  {currentEmotion.learningState}
                </span>
              </div>
              <div className="text-xs text-gray-500">
                {currentEmotion.mode} mode
              </div>
            </div>
            
            <div className="mt-1 text-xs text-gray-400">
              Emotion: {currentEmotion.emotion} ({Math.round(currentEmotion.confidence * 100)}%)
            </div>
          </div>
        )}
      </div>

      {/* Webcam + Controls */}
      <div className="w-64 space-y-4">
        <WebcamCaptureHybrid 
          onEmotionDetected={handleEmotionDetected}
          isActive={true}
        />

        {/* Emotion History */}
        <div className="bg-surface-1 p-3 rounded-lg">
          <h3 className="text-sm font-semibold mb-2">Recent Emotions</h3>
          <div className="space-y-1">
            {emotionHistory.slice(-5).reverse().map((entry, i) => (
              <div key={i} className="flex justify-between text-xs">
                <span className="text-gray-400">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
                <span className={cn(
                  'font-mono',
                  entry.emotion === 'happy' ? 'text-green-400' :
                  entry.emotion === 'confused' ? 'text-yellow-400' :
                  'text-gray-300'
                )}>
                  {entry.emotion}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Intervention Modal */}
      {showIntervention && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-surface-1 p-6 rounded-lg max-w-md">
            <h2 className="text-2xl font-bold text-primary mb-4">
              🤔 Need Help?
            </h2>
            
            <p className="text-gray-300 mb-4">
              We noticed you might be confused. Would you like to:
            </p>

            <div className="space-y-2">
              <button 
                onClick={() => {
                  // Rewind video 30 seconds
                  if (videoRef.current) {
                    videoRef.current.currentTime -= 30;
                  }
                  closeIntervention();
                }}
                className="w-full px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/80"
              >
                ⏪ Rewatch Last Section
              </button>

              <button 
                onClick={() => {
                  // Open help resources
                  window.open('/help', '_blank');
                  closeIntervention();
                }}
                className="w-full px-4 py-2 bg-surface-2 rounded-lg hover:bg-surface-3"
              >
                📚 View Help Resources
              </button>

              <button 
                onClick={closeIntervention}
                className="w-full px-4 py-2 bg-surface-2 rounded-lg hover:bg-surface-3"
              >
                ✓ Continue Watching
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
