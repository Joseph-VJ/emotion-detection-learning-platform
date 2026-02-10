import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { getRankForLevel } from '../components/game/LevelUpModal';

// Game Context for global state management
const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [user, setUser] = useState(null);
  const [currentMission, setCurrentMission] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Currency state
  const [coins, setCoins] = useState(0);
  const [gems, setGems] = useState(0);

  // Achievement state
  const [achievements, setAchievements] = useState([]);
  const [achievementProgress, setAchievementProgress] = useState({});

  // Challenge state
  const [dailyChallenges, setDailyChallenges] = useState([]);
  const [weeklyChallenge, setWeeklyChallenge] = useState(null);
  const [challengeProgress, setChallengeProgress] = useState({});

  // Inventory state
  const [inventory, setInventory] = useState([]);
  const [equippedItems, setEquippedItems] = useState({});

  // Modal states
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpData, setLevelUpData] = useState({ level: 1, xpGained: 0, rank: 'D' });
  const [showAchievement, setShowAchievement] = useState(false);
  const [achievementData, setAchievementData] = useState(null);
  const [showStreakModal, setShowStreakModal] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  }, [user]);

  const login = useCallback((userData) => {
    setUser(userData);
    setCoins(userData?.coins || 0);
    setGems(userData?.gems || 0);
    setAchievements(Array.isArray(userData?.achievements) ? userData.achievements : []);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setCurrentMission(null);
    setCoins(0);
    setGems(0);
    setAchievements([]);
    setAchievementProgress({});
    setDailyChallenges([]);
    setWeeklyChallenge(null);
    setChallengeProgress({});
    setInventory([]);
    setEquippedItems({});
  }, []);

  /**
   * Trigger celebration with confetti
   * @param {string} type - Type of celebration: 'levelUp', 'missionComplete', 'dailyClaim', 'achievement', 'streak'
   */
  const triggerCelebration = useCallback((type = 'default') => {
    // Check for reduced motion preference (defensive)
    const prefersReducedMotion = typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;
    if (prefersReducedMotion) return;

    const presets = {
      levelUp: () => {
        confetti({
          particleCount: 150,
          spread: 100,
          colors: ['#4f46e5', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'],
          origin: { y: 0.6 },
          zIndex: 100
        });
      },
      missionComplete: () => {
        confetti({ particleCount: 100, angle: 60, spread: 55, origin: { x: 0 }, zIndex: 100 })
          .then(() => confetti({ particleCount: 100, angle: 120, spread: 55, origin: { x: 1 }, zIndex: 100 }));
      },
      dailyClaim: () => {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.7 },
          colors: ['#f59e0b', '#fbbf24'],
          zIndex: 100
        });
      },
      achievement: () => {
        confetti({
          particleCount: 200,
          spread: 180,
          origin: { y: 0.5 },
          colors: ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff'],
          zIndex: 100
        });
      },
      streak: () => {
        confetti({
          particleCount: 60,
          spread: 90,
          origin: { y: 0.7 },
          colors: ['#f97316', '#ef4444', '#fbbf24'],
          zIndex: 100
        });
      },
      default: () => {
        confetti({ particleCount: 50, spread: 70, zIndex: 100 });
      }
    };

    presets[type]?.();
  }, []);

  const addXP = useCallback((amount) => {
    setUser(prev => {
      if (!prev) return null;
      const previousXP = Number(prev.xp || 0);
      const oldLevel = Number(prev.level || 1);
      const newXP = previousXP + amount;
      let newLevel = oldLevel;
      let xpToNext = Number(prev.xpToNextLevel || oldLevel * 1000);

      // Level up logic
      while (newXP >= xpToNext) {
        newLevel += 1;
        xpToNext = newLevel * 1000;
      }

      // Trigger level up celebration if level increased
      if (newLevel > oldLevel) {
        const rank = getRankForLevel(newLevel);
        setLevelUpData({
          level: newLevel,
          xpGained: amount,
          rank: rank
        });
        setShowLevelUp(true);
        triggerCelebration('levelUp');
      }

      return {
        ...prev,
        xp: newXP,
        level: newLevel,
        xpToNextLevel: xpToNext
      };
    });
  }, [triggerCelebration]);

  const extendStreak = useCallback(() => {
    setUser(prev => {
      if (!prev) return null;
      triggerCelebration('streak');
      return {
        ...prev,
        streak: prev.streak + 1
      };
    });
  }, [triggerCelebration]);

  const claimDaily = useCallback(() => {
    setUser(prev => {
      if (!prev || prev.dailyClaimed) return prev;
      triggerCelebration('dailyClaim');
      return {
        ...prev,
        dailyClaimed: true
      };
    });
  }, [triggerCelebration]);

  const addToast = useCallback((toast) => {
    const id = Date.now();
    setToasts(prev => [...prev, { ...toast, id }]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const startMission = useCallback((mission) => {
    setCurrentMission(mission);
  }, []);

  const completeMission = useCallback((mission) => {
    // Award XP
    addXP(mission.xpReward);

    // Trigger celebration
    triggerCelebration('missionComplete');

    // Show completion toast
    addToast({
      type: 'complete',
      message: `Mission Complete: ${mission.title}`,
      amount: `+${mission.xpReward} XP`
    });

    setCurrentMission(null);
  }, [addXP, addToast, triggerCelebration]);

  /**
   * Show achievement unlocked modal
   */
  const showAchievementModal = useCallback((achievement) => {
    setAchievementData(achievement);
    setShowAchievement(true);
    triggerCelebration('achievement');
  }, [triggerCelebration]);

  /**
   * Show streak warning modal
   */
  const showStreakWarningModal = useCallback(() => {
    setShowStreakModal(true);
  }, []);

  // Currency functions
  const addCoins = useCallback((amount) => {
    setCoins(prev => prev + amount);
    addToast({
      type: 'currency',
      message: `+${amount} Coins`,
      icon: '💰'
    });
  }, [addToast]);

  const addGems = useCallback((amount) => {
    setGems(prev => prev + amount);
    addToast({
      type: 'currency',
      message: `+${amount} Gems`,
      icon: '💎'
    });
  }, [addToast]);

  const spendCoins = useCallback((amount) => {
    setCoins(prev => Math.max(0, prev - amount));
    return coins >= amount;
  }, [coins]);

  const spendGems = useCallback((amount) => {
    setGems(prev => Math.max(0, prev - amount));
    return gems >= amount;
  }, [gems]);

  // Achievement functions
  const updateAchievementProgress = useCallback((achievementId, progress) => {
    setAchievementProgress(prev => ({
      ...prev,
      [achievementId]: Math.max(0, progress)
    }));
  }, []);

  const unlockAchievement = useCallback((achievement) => {
    if (!achievements.includes(achievement.id)) {
      setAchievements(prev => [...prev, achievement.id]);
      showAchievementModal(achievement);
    }
  }, [achievements, showAchievementModal]);

  // Challenge functions
  const updateChallengeProgress = useCallback((challengeId, progress) => {
    setChallengeProgress(prev => ({
      ...prev,
      [challengeId]: Math.max(0, progress)
    }));
  }, []);

  const completeChallenge = useCallback((challenge) => {
    // Award rewards
    if (challenge.rewardType === 'coins') {
      addCoins(challenge.reward);
    } else if (challenge.rewardType === 'gems') {
      addGems(challenge.reward);
    } else if (challenge.rewardType === 'xp') {
      addXP(challenge.reward);
    }

    addToast({
      type: 'complete',
      message: `Challenge Complete: ${challenge.title}`,
      amount: `+${challenge.reward} ${challenge.rewardType}`
    });
  }, [addCoins, addGems, addXP, addToast]);

  // Inventory functions
  const addToInventory = useCallback((item) => {
    setInventory(prev => [...prev, { ...item, id: Date.now() }]);
    addToast({
      type: 'item',
      message: `Got: ${item.name}`,
      icon: item.icon || '🎁'
    });
  }, [addToast]);

  const equipItem = useCallback((itemId, slot) => {
    setEquippedItems(prev => ({
      ...prev,
      [slot]: itemId
    }));
  }, []);

  const unequipItem = useCallback((slot) => {
    setEquippedItems(prev => {
      const updated = { ...prev };
      delete updated[slot];
      return updated;
    });
  }, []);

  const removeFromInventory = useCallback((itemId) => {
    setInventory(prev => prev.filter(item => item.id !== itemId));
  }, []);

  const value = {
    user,
    currentMission,
    toasts,
    login,
    logout,
    addXP,
    extendStreak,
    claimDaily,
    addToast,
    removeToast,
    startMission,
    completeMission,
    triggerCelebration,
    showAchievementModal,
    showStreakWarningModal,
    // Currency
    coins,
    setCoins,
    gems,
    setGems,
    addCoins,
    addGems,
    spendCoins,
    spendGems,
    // Achievements
    achievements,
    setAchievements,
    achievementProgress,
    updateAchievementProgress,
    unlockAchievement,
    // Challenges
    dailyChallenges,
    setDailyChallenges,
    weeklyChallenge,
    setWeeklyChallenge,
    challengeProgress,
    updateChallengeProgress,
    completeChallenge,
    // Inventory
    inventory,
    setInventory,
    equippedItems,
    setEquippedItems,
    addToInventory,
    equipItem,
    unequipItem,
    removeFromInventory,
    // Modal states
    showLevelUp,
    setShowLevelUp,
    levelUpData,
    showAchievement,
    setShowAchievement,
    achievementData,
    showStreakModal,
    setShowStreakModal
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
