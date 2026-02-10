import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, AlertCircle, RotateCcw, CheckCircle, X } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { HUDStrip } from '../components/game/HUDStrip';
import { Sidebar } from '../components/layout/Sidebar';
import { VideoPlayer } from '../components/video/VideoPlayer';
import { WebcamCaptureHybrid } from '../components/video/WebcamCaptureHybrid';
import { FocusBar } from '../components/game/FocusBar';
import { EmotionDisplay } from '../components/game/EmotionDisplay';
import { NPCModal } from '../components/game/NPCModal';
import { ToastContainer, RewardToast } from '../components/game/Toast';
import { cn } from '../lib/utils';
import { engagementAPI } from '../api';

/**
 * Classroom - Video Learning Screen
 * 70% Clean / 30% Game ratio
 * Goal: Focus & Flow with adaptive intervention
 */
export default function Classroom({ user, mission, onBack, onComplete, onLogout }) {
  // Validate required props
  if (!mission) {
    return (
      <GameLayer className="min-h-screen flex items-center justify-center">
        <div className="glass-panel p-8 text-center rounded-2xl max-w-md">
          <AlertCircle className="w-16 h-16 text-danger mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">No Mission Selected</h2>
          <p className="text-text-muted mb-6">Please select a mission from the dashboard to begin learning.</p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-bold"
          >
            Return to Dashboard
          </button>
        </div>
      </GameLayer>
    );
  }

  const [focusLevel, setFocusLevel] = useState(85);
  const [maxFocus] = useState(100);
  const [emotion, setEmotion] = useState('neutral');
  const [allEmotions, setAllEmotions] = useState({});
  const [emotionConfidence, setEmotionConfidence] = useState(0);
  const [emotionReasoning, setEmotionReasoning] = useState('');
  const [showNPCModal, setShowNPCModal] = useState(false);
  const [npcMessage, setNpcMessage] = useState('');
  const [toasts, setToasts] = useState([]);
  const [activeNav, setActiveNav] = useState('missions');
  const [missionProgress, setMissionProgress] = useState(mission?.progress || 0);
  const [isAborted, setIsAborted] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Warning timer state
  const [warningActive, setWarningActive] = useState(false);
  const [warningTimer, setWarningTimer] = useState(30);
  const warningIntervalRef = useRef(null);
  const negativeStartTime = useRef(null);

  const videoRef = useRef(null);
  const confusionCounter = useRef(0);
  const sessionId = useRef(Date.now().toString());
  const engagementQueue = useRef([]);

  // Cleanup all intervals on unmount
  useEffect(() => {
    return () => {
      if (warningIntervalRef.current) {
        clearInterval(warningIntervalRef.current);
        warningIntervalRef.current = null;
      }
    };
  }, []);

  // Handle warning timer countdown
  useEffect(() => {
    if (warningActive && warningTimer > 0) {
      warningIntervalRef.current = setInterval(() => {
        setWarningTimer(prev => {
          if (prev <= 1) {
            // Timer reached 0 - trigger intervention
            clearInterval(warningIntervalRef.current);
            setShowNPCModal(true);
            setNpcMessage(emotion);
            setWarningActive(false);

            // Auto-pause video
            if (videoRef.current && videoRef.current.readyState >= 2) {
              videoRef.current.pause();
            }
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (warningIntervalRef.current) {
        clearInterval(warningIntervalRef.current);
      }
    };
  }, [warningActive, emotion]);

  // Handle emotion detection from hybrid component
  const handleEmotionResult = (result) => {
    console.log('🎭 Hybrid emotion result:', result);

    // Map hybrid response to existing format
    const detectedEmotion = result.emotion;
    const confidence = result.confidence || result.score || 0;
    const score = result.engagement_score || confidence;

    // Use all_emotions if available, otherwise create single emotion object
    const emotionsData = result.all_emotions || {
      [detectedEmotion]: confidence * 100
    };

    console.log(`🎭 Detected: ${detectedEmotion} (${(confidence * 100).toFixed(1)}%) via ${result.detectionMode || result.method}`);

    // Update state with new emotion
    setEmotion(detectedEmotion || 'neutral');
    setEmotionConfidence(confidence || 0);
    setAllEmotions(emotionsData);

    // Generate reasoning
    const reasoningText = generateReasoning(detectedEmotion, emotionsData);
    setEmotionReasoning(reasoningText);

    // Log engagement data to backend with retry queue
    if (mission?._id || mission?.id) {
      // Map frontend emotions to database-valid emotions
      const dbValidEmotion = {
        'confused': 'fear',      // Map confused -> fear (both mean struggle)
        'bored': 'disgust',      // Map bored -> disgust (both mean disengagement)
        'focused': 'neutral',    // Map focused -> neutral
        'frustrated': 'angry'    // Map frustrated -> angry
      }[detectedEmotion] || detectedEmotion;

      // Map intervention types to database-valid values
      const dbValidInterventionType = result.needs_intervention ? 'encourage' : 'none';

      const engagementData = {
        missionId: mission._id || mission.id,
        sessionId: sessionId.current,
        emotion: dbValidEmotion,
        confidence,
        score,
        videoTimestamp: videoRef.current?.currentTime || 0,
        interventionTriggered: result.needs_intervention || false,
        interventionType: dbValidInterventionType
      };

      engagementAPI.log(engagementData)
        .then(() => {
          // Process queue if exists
          if (engagementQueue.current.length > 0) {
            const queued = engagementQueue.current.shift();
            engagementAPI.log(queued).catch(() => {
              engagementQueue.current.unshift(queued); // Put back if fails
            });
          }
        })
        .catch(err => {
          console.warn('⚠️ Engagement logging failed, queuing for retry:', err.message);
          // Queue for retry (max 50 entries to prevent memory issues)
          if (engagementQueue.current.length < 50) {
            engagementQueue.current.push(engagementData);
          }
        });
    }

    // Adjust focus based on emotion score
    const focusChange = Math.round((score - 0.5) * 20);

    setFocusLevel(prev => {
      const newLevel = Math.max(0, Math.min(maxFocus, prev + focusChange));
      return newLevel;
    });

    // Track negative emotions for intervention (using database-valid emotions only)
    const isNegativeEmotion = detectedEmotion === 'fear' ||
      detectedEmotion === 'sad' ||
      detectedEmotion === 'angry' ||
      detectedEmotion === 'disgust';

    // If hybrid component says intervention needed, or we detect negative emotion
    if (result.needs_intervention || (isNegativeEmotion && !showNPCModal)) {
      // Start warning timer if not already active
      if (!warningActive) {
        console.log('⚠️ Intervention needed - starting 30s warning timer');
        setWarningActive(true);
        setWarningTimer(30);
        negativeStartTime.current = Date.now();
      }
      confusionCounter.current += 1;

      // If confusion counter is high, trigger immediate intervention
      if (confusionCounter.current >= 2) {
        console.log('🚨 Triggering immediate intervention');
        setShowNPCModal(true);
        setNpcMessage(detectedEmotion);
        setWarningActive(false);
        if (warningIntervalRef.current) {
          clearInterval(warningIntervalRef.current);
        }
        // Pause video
        if (videoRef.current && videoRef.current.readyState >= 2) {
          videoRef.current.pause();
        }
      }
    } else if (!isNegativeEmotion) {
      // Reset warning if positive/neutral emotion detected
      if (warningActive) {
        console.log('✅ Positive emotion detected - resetting warning');
        setWarningActive(false);
        setWarningTimer(30);
        if (warningIntervalRef.current) {
          clearInterval(warningIntervalRef.current);
        }
      }
      confusionCounter.current = 0;
      negativeStartTime.current = null;
    }
  };

  /* LEGACY - OLD handleFrameCapture (replaced by handleEmotionResult)
  // Real emotion detection from webcam frames (LEGACY - now handled by hybrid component)
  const handleFrameCapture = async (imageData) => {
    if (isAnalyzing) {
      console.log('⏳ Already analyzing, skipping...');
      return;
    }
    
    console.log('📸 Frame received, calling AI service...');
    setIsAnalyzing(true);
    
    try {
      const startTime = Date.now();
      const response = await aiAPI.analyze(imageData);
      const endTime = Date.now();
      
      console.log(`✅ AI Response (${endTime - startTime}ms):`, response.data);
      
      if (!response.data || !response.data.emotion) {
        console.error('❌ Invalid response:', response.data);
        return;
      }
      
      // Extract data from response
      const { 
        emotion: detectedEmotion, 
        score, 
        confidence,
        all_emotions,
        emotions 
      } = response.data;
      
      // Use all_emotions if available, otherwise emotions
      const emotionsData = all_emotions || emotions || {};
      
      console.log(`🎭 Detected: ${detectedEmotion} (${(confidence * 100).toFixed(1)}%)`);
      
      // Update state with new emotion
      setEmotion(detectedEmotion || 'neutral');
      setEmotionConfidence(confidence || 0);
      setAllEmotions(emotionsData);
      
      // Generate reasoning
      const reasoningText = generateReasoning(detectedEmotion, emotionsData);
      setEmotionReasoning(reasoningText);
      
      // Log engagement data to backend
      if (mission?._id || mission?.id) {
        engagementAPI.log({
          missionId: mission._id || mission.id,
          sessionId: sessionId.current,
          emotion: detectedEmotion,
          confidence,
          score,
          videoTimestamp: videoRef.current?.currentTime || 0,
          interventionTriggered: false,
          interventionType: 'none'
        }).catch(err => console.error('Failed to log engagement:', err));
      }
      
      // Adjust focus based on emotion score
      const focusChange = Math.round((score - 0.5) * 20);
      
      setFocusLevel(prev => {
        const newLevel = Math.max(0, Math.min(maxFocus, prev + focusChange));
        return newLevel;
      });
      
      // Track negative emotions for 30-second warning
      const isNegativeEmotion = detectedEmotion === 'fear' || detectedEmotion === 'sad' || detectedEmotion === 'angry' || detectedEmotion === 'disgust';
      
      if (isNegativeEmotion && !showNPCModal) {
        // Start warning timer if not already active
        if (!warningActive) {
          console.log('⚠️ Negative emotion detected - starting 30s warning timer');
          setWarningActive(true);
          setWarningTimer(30);
          negativeStartTime.current = Date.now();
        }
        confusionCounter.current += 1;
      } else if (!isNegativeEmotion) {
        // Reset warning if positive/neutral emotion detected
        if (warningActive) {
          console.log('✅ Positive emotion detected - resetting warning');
          setWarningActive(false);
          setWarningTimer(30);
          if (warningIntervalRef.current) {
            clearInterval(warningIntervalRef.current);
          }
        }
        confusionCounter.current = 0;
        negativeStartTime.current = null;
      }
    } catch (error) {
      console.error('❌ Emotion detection failed:', error);
      console.error('Error details:', error.response?.data || error.message);
      // Fallback to neutral on error
      setEmotion('neutral');
    } finally {
      setIsAnalyzing(false);
    }
  };
  END LEGACY */

  // Generate reasoning for why this emotion was detected
  const generateReasoning = (emotion, emotions) => {
    if (!emotion) return 'Analyzing...';

    const emotionMap = {
      happy: 'Facial features show positive expression (smile, raised cheeks)',
      sad: 'Detected downturned mouth and lowered gaze',
      angry: 'Furrowed brow and tense facial muscles detected',
      surprise: 'Wide eyes and open mouth indicate surprise',
      fear: 'Wide eyes with raised eyebrows suggest confusion/worry',
      disgust: 'Wrinkled nose and raised upper lip detected',
      neutral: 'Relaxed facial expression with no strong emotions'
    };

    let topEmotionsText = '';
    if (emotions && Object.keys(emotions).length > 0) {
      topEmotionsText = Object.entries(emotions)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([e, s]) => `${e}(${(s * 100).toFixed(0)}%)`)
        .join(', ');
    }

    const base = emotionMap[emotion] || 'Analyzing facial features...';
    return topEmotionsText ? `${base}. Top: ${topEmotionsText}` : base;
  };

  const handleRewind = () => {
    // Rewind video 30 seconds
    if (videoRef.current && videoRef.current.readyState >= 2) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 30);
      videoRef.current.play().catch(err => console.log('Play failed:', err));
    }

    setShowNPCModal(false);
    confusionCounter.current = 0;
    setWarningActive(false);
    setWarningTimer(30);
    negativeStartTime.current = null;

    // Show toast
    const toast = {
      id: Date.now(),
      type: 'complete',
      message: 'Knowledge restored! Video rewound.',
    };
    setToasts(prev => [...prev, toast]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 3000);
  };

  const handleContinue = () => {
    setShowNPCModal(false);
    confusionCounter.current = 0;
    setWarningActive(false);
    setWarningTimer(30);
    negativeStartTime.current = null;

    if (videoRef.current && videoRef.current.readyState >= 2) {
      videoRef.current.play().catch(err => console.log('Play failed:', err));
    }
  };

  const handleVideoTimeUpdate = (currentTime) => {
    // Update mission progress based on video progress
    if (videoRef.current && isFinite(videoRef.current.duration) && videoRef.current.duration > 0) {
      const progress = Math.round((currentTime / videoRef.current.duration) * 100);
      setMissionProgress(Math.min(100, Math.max(0, progress)));
    }
  };

  const handleVideoComplete = () => {
    // Mission complete!
    const toast = {
      id: Date.now(),
      type: 'complete',
      message: 'Mission Complete!',
      amount: `+${mission?.xpReward || 500} XP`
    };
    setToasts(prev => [...prev, toast]);

    setTimeout(() => {
      onComplete?.(mission);
    }, 2000);
  };

  const handleAbort = () => {
    setIsAborted(true);
  };

  const handleNav = (itemId) => {
    if (itemId === 'logout') {
      onLogout?.();
      return;
    }
    setActiveNav(itemId);
    if (itemId === 'dashboard') {
      onBack?.();
    }
  };

  if (isAborted) {
    return (
      <GameLayer className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-panel p-8 max-w-md text-center rounded-2xl relative overflow-hidden border-danger/30">
          <div className="absolute inset-0 bg-danger/5 animate-pulse-slow" />
          <AlertCircle className="w-20 h-20 text-danger mx-auto mb-6 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
          <h2 className="text-2xl font-bold text-text-primary mb-2 tracking-tight">
            MISSION ABORTED
          </h2>
          <p className="text-text-muted mb-8 relative z-10">
            Progress saved to local neural logs. Resume anytime from command center.
          </p>
          <div className="flex gap-4 relative z-10">
            <button
              onClick={() => setIsAborted(false)}
              className="flex-1 py-3 bg-surface-2/50 hover:bg-surface-2 border border-slate-200 text-text-primary rounded-xl font-medium transition-colors backdrop-blur-sm"
            >
              Resume Mission
            </button>
            <button
              onClick={onBack}
              className="flex-1 py-3 bg-danger hover:bg-danger/80 text-white rounded-xl font-bold transition-all shadow-lg shadow-danger/20"
            >
              Return to Base
            </button>
          </div>
        </div>
      </GameLayer>
    );
  }

  return (
    <GameLayer className="min-h-screen flex flex-col overflow-hidden">
      {/* Removed HUD Strip for cleaner classroom view */}

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeItem={activeNav}
          onNavigate={handleNav}
          userRole={user?.role}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-8 overflow-hidden relative flex gap-6">

          {/* Main Viewport (Video) */}
          <div className="flex-[3] flex flex-col gap-4 h-full relative z-10">
            {/* Mission Header */}
            <div className="flex items-center justify-between glass-card p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-4">
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-cobalt-subtle rounded-lg transition-colors text-cobalt"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                    {mission?.title || 'Learning Module'}
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100">In Progress</span>
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Progress</div>
                  <div className="text-xl font-bold text-cobalt">{missionProgress}%</div>
                </div>
              </div>
            </div>

            {/* Video Container */}
            <div className="flex-1 relative rounded-2xl overflow-hidden glass-card border border-slate-100 shadow-xl group">
              <VideoPlayer
                ref={videoRef}
                src={mission.videoUrl || mission.video || '/lesson1.mp4'}
                onTimeUpdate={handleVideoTimeUpdate}
                onPause={() => console.log('Video paused')}
                onPlay={() => console.log('Video playing')}
                className="w-full h-full object-contain relative z-10"
              />

              {/* Overlay Warning */}
              {warningActive && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-6 animate-pulse px-8 shadow-lg">
                  <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center border border-amber-200">
                    <AlertCircle className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-amber-700 text-lg">Attention Required</h3>
                    <p className="text-xs text-amber-600">Intervention in: {warningTimer}s</p>
                  </div>
                  <div className="w-px h-10 bg-amber-200" />
                  <div className="text-4xl font-bold text-amber-600">
                    00:{String(warningTimer).padStart(2, '0')}
                  </div>
                </div>
              )}
            </div>

            {/* Controls Deck */}
            <div className="glass-card p-4 rounded-2xl flex items-center gap-6 border border-slate-100">
              <div className="flex-1">
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Focus Level</div>
                <FocusBar level={focusLevel} />
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="flex gap-4">
                <button className="px-4 py-2 hover:bg-cobalt-subtle rounded-lg border border-slate-200 text-slate-600 hover:text-cobalt transition-colors text-sm font-medium">Notes</button>
                <button className="px-4 py-2 hover:bg-cobalt-subtle rounded-lg border border-slate-200 text-slate-600 hover:text-cobalt transition-colors text-sm font-medium">Resources</button>
              </div>
            </div>
          </div>

          {/* Right Panel - Webcam & Info */}
          <div className="flex-1 min-w-[320px] max-w-sm flex flex-col gap-4 h-full overflow-hidden">
            {/* Webcam Scanner */}
            <div className="glass-card p-1 rounded-2xl border border-slate-100 relative overflow-hidden shadow-lg">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cobalt to-transparent animate-scan" />
              <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-100">
                <WebcamCaptureHybrid
                  onEmotionDetected={handleEmotionResult}
                  isActive={!isAborted}
                  className="w-full h-full object-cover"
                />

                {/* Scanner Overlay UI */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-2 left-2 text-[10px] text-cobalt font-medium bg-white/90 px-2 py-0.5 rounded-full border border-cobalt/20 shadow-sm">
                    Emotion Detection Active
                  </div>
                  {/* Corner Brackets */}
                  <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cobalt/30" />
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cobalt/30" />
                </div>
              </div>

              {/* Emotion Readout */}
              <div className="p-3">
                <EmotionDisplay
                  emotion={emotion}
                  allEmotions={allEmotions}
                  confidence={emotionConfidence}
                  reasoning={emotionReasoning}
                />
              </div>
            </div>

            {/* Mission Info */}
            <div className="flex-1 glass-card rounded-2xl p-0 flex flex-col border border-slate-100 overflow-hidden shadow-lg">
              <div className="p-4 border-b border-slate-100 bg-slate-50">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-action rounded-full animate-pulse" />
                  Mission Details
                </h3>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                <div className="p-4 bg-cobalt-subtle rounded-xl border border-cobalt/10 text-sm">
                  <span className="text-cobalt font-semibold block mb-2">Objective</span>
                  <p className="text-slate-600">{mission?.description || "Complete the module while maintaining high focus levels."}</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm">
                  <span className="text-slate-500 font-medium block mb-2 text-xs uppercase tracking-wider">AI Assistant</span>
                  <p className="text-slate-700">Focus detection is active. Stay engaged with the learning material for best results.</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100">
                <button
                  onClick={handleAbort}
                  className="w-full py-3 bg-red-50 text-red-600 border border-red-200 rounded-xl hover:bg-red-100 transition-all font-medium text-sm"
                >
                  End Session
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* NPC Intervention Modal */}
      <NPCModal
        isOpen={showNPCModal}
        emotion={npcMessage}
        onRewind={handleRewind}
        onContinue={handleContinue}
        onClose={handleContinue}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
    </GameLayer>
  );
}
