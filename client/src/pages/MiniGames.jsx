import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gamepad2, Trophy, Target, Zap, Brain, Calculator, Shuffle,
  Play, RotateCcw, Crown, Star, TrendingUp, Award,
  Medal, Clock, Flame, Coins, Gem as GemIcon, X
} from 'lucide-react';
import { minigamesAPI } from '../api';
import { cn } from '../lib/utils';
import { extractArray } from '../utils/apiResponse';

/**
 * Mini Games Arena - Gamified learning games
 * Features:
 * - Multiple game types (Memory Quiz, Reaction Test, Math Challenge, Word Scramble)
 * - Leaderboard for each game
 * - Personal best tracking
 * - Score submission
 * - XP and coin rewards
 */
export function MiniGames({ user, onNavigate, onLogout }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [gameState, setGameState] = useState('menu'); // menu, playing, results
  const [score, setScore] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [personalBest, setPersonalBest] = useState(null);
  const [loading, setLoading] = useState(false);

  const toApiGameType = (gameId) => ({
    'memory-quiz': 'memory',
    'reaction-test': 'reaction',
    'math-challenge': 'quiz',
    'word-scramble': 'focus',
  }[gameId] || gameId);

  // Game configurations
  const games = [
    {
      id: 'memory-quiz',
      name: 'Memory Quiz',
      description: 'Test your memory with card matching',
      icon: Brain,
      color: '#8b5cf6',
      bgColor: 'bg-cobalt-subtle',
      borderColor: 'border-cobalt',
      difficulty: 'Medium',
      xpReward: 50,
      coinReward: 25,
    },
    {
      id: 'reaction-test',
      name: 'Reaction Test',
      description: 'How fast can you react?',
      icon: Zap,
      color: '#f59e0b',
      bgColor: 'bg-yellow-500/20',
      borderColor: 'border-yellow-500',
      difficulty: 'Easy',
      xpReward: 30,
      coinReward: 15,
    },
    {
      id: 'math-challenge',
      name: 'Math Challenge',
      description: 'Solve math problems quickly',
      icon: Calculator,
      color: '#22c55e',
      bgColor: 'bg-green-500/20',
      borderColor: 'border-green-500',
      difficulty: 'Medium',
      xpReward: 40,
      coinReward: 20,
    },
    {
      id: 'word-scramble',
      name: 'Word Scramble',
      description: 'Unscramble the hidden words',
      icon: Shuffle,
      color: '#3b82f6',
      bgColor: 'bg-blue-500/20',
      borderColor: 'border-blue-500',
      difficulty: 'Easy',
      xpReward: 35,
      coinReward: 18,
    },
  ];

  // Fetch leaderboard and personal best when game is selected
  useEffect(() => {
    if (selectedGame) {
      const fetchGameData = async () => {
        try {
          const apiGameType = toApiGameType(selectedGame.id);
          const [leaderboardRes, bestRes] = await Promise.all([
            minigamesAPI.getLeaderboard(apiGameType),
            minigamesAPI.getPersonalBest(),
          ]);

          const leaderboardRows = extractArray(leaderboardRes);
          const leaderboardData = leaderboardRows.map((entry) => ({
            id: entry.id,
            userName: entry.user?.name || entry.userName || 'Learner',
            score: Number(entry.score || 0),
          }));

          const bestData = extractArray(bestRes);
          const gameBest = bestData.find(s => s.gameType === apiGameType);

          setLeaderboard(leaderboardData);
          setPersonalBest(gameBest?.bestScore || 0);
        } catch (error) {
          console.error('Failed to fetch game data:', error);
        }
      };

      fetchGameData();
    }
  }, [selectedGame]);

  // Start game
  const startGame = (game) => {
    setSelectedGame(game);
    setGameState('playing');
    setScore(0);
  };

  // Submit score
  const submitScore = async () => {
    try {
      setLoading(true);
      const apiGameType = toApiGameType(selectedGame.id);
      await minigamesAPI.submitScore(apiGameType, { score });

      // Show results screen
      setGameState('results');

      // Refresh leaderboard
      const res = await minigamesAPI.getLeaderboard(apiGameType);
      const rows = extractArray(res).map((entry) => ({
        id: entry.id,
        userName: entry.user?.name || entry.userName || 'Learner',
        score: Number(entry.score || 0),
      }));
      setLeaderboard(rows);
    } catch (error) {
      console.error('Failed to submit score:', error);
    } finally {
      setLoading(false);
    }
  };

  // Return to menu
  const returnToMenu = () => {
    setGameState('menu');
    setSelectedGame(null);
    setScore(0);
  };

  // Render game component based on selection
  const renderGame = () => {
    if (!selectedGame) return null;

    switch (selectedGame.id) {
      case 'reaction-test':
        return <ReactionTestGame onComplete={setScore} />;
      case 'math-challenge':
        return <MathChallengeGame onComplete={setScore} />;
      case 'word-scramble':
        return <WordScrambleGame onComplete={setScore} />;
      case 'memory-quiz':
        return <MemoryQuizGame onComplete={setScore} />;
      default:
        return <div className="text-text-primary text-center">Game coming soon!</div>;
    }
  };

  // Menu screen
  if (gameState === 'menu') {
    return (
      <div className="min-h-screen">
        <Header onNavigate={onNavigate} />

        <main className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-text-primary mb-2 flex items-center justify-center gap-3">
              <Gamepad2 className="w-10 h-10 text-primary" />
              Mini Games Arena
            </h1>
            <p className="text-text-muted">Play games to earn XP and coins!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {games.map((game, index) => {
              const Icon = game.icon;
              return (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => startGame(game)}
                  className={cn(
                    "glass-panel rounded-xl border-2 p-6 cursor-pointer transition-all",
                    game.borderColor,
                    game.bgColor,
                    "hover:scale-105 hover:shadow-lg"
                  )}
                >
                  <div className="flex justify-center mb-4">
                    <div className={cn(
                      "w-20 h-20 rounded-2xl flex items-center justify-center",
                      game.bgColor
                    )} style={{ backgroundColor: game.color + '30' }}>
                      <Icon className="w-10 h-10" style={{ color: game.color }} />
                    </div>
                  </div>
                  <h3 className="text-text-primary font-bold text-center mb-2">{game.name}</h3>
                  <p className="text-text-muted text-sm text-center mb-4">{game.description}</p>
                  <div className="flex items-center justify-center gap-4 text-sm mb-4">
                    <span className="flex items-center gap-1 text-warning">
                      <Star className="w-4 h-4" />
                      {game.xpReward} XP
                    </span>
                    <span className="flex items-center gap-1 text-yellow-400">
                      <Coins className="w-4 h-4" />
                      {game.coinReward}
                    </span>
                  </div>
                  <button className="w-full py-3 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:scale-105 transition-all">
                    <Play className="w-5 h-5" />
                    Play Now
                  </button>
                </motion.div>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // Playing screen
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen">
        <Header onNavigate={onNavigate} />

        <main className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={returnToMenu}
              className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Exit
            </button>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-text-primary">{selectedGame.name}</h2>
              <p className="text-text-muted text-sm">Score: {score}</p>
            </div>
            <div className="w-24" />
          </div>

          <div className="glass-panel rounded-xl border border-slate-200 p-8">
            {renderGame()}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={submitScore}
              disabled={loading || score === 0}
              className={cn(
                "px-8 py-3 rounded-xl font-medium transition-all flex items-center gap-2 mx-auto",
                "bg-gradient-to-r from-primary to-cobalt-light text-white hover:scale-105",
                (loading || score === 0) && "opacity-50 cursor-not-allowed"
              )}
            >
              {loading ? 'Submitting...' : 'Submit Score'}
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Results screen
  if (gameState === 'results') {
    const isPersonalBest = score > personalBest;
    const gameXP = selectedGame?.xpReward || 0;
    const gameCoins = selectedGame?.coinReward || 0;

    return (
      <div className="min-h-screen">
        <Header onNavigate={onNavigate} />

        <main className="max-w-2xl mx-auto px-4 py-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-xl border border-slate-200 p-8 text-center"
          >
            {/* Trophy Animation */}
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="mb-6"
            >
              <Trophy className="w-24 h-24 text-warning mx-auto" />
            </motion.div>

            <h2 className="text-3xl font-bold text-text-primary mb-2">Game Over!</h2>
            <p className="text-text-muted mb-6">{selectedGame.name}</p>

            {/* Score Display */}
            <div className="glass-panel rounded-xl p-6 mb-6 border border-slate-200">
              <p className="text-text-muted text-sm mb-2">Your Score</p>
              <p className="text-6xl font-bold text-text-primary mb-2">{score}</p>
              {isPersonalBest && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-2 bg-warning/20 text-warning px-4 py-2 rounded-full"
                >
                  <TrendingUp className="w-4 h-4" />
                  New Personal Best!
                </motion.div>
              )}
              {personalBest > 0 && !isPersonalBest && (
                <p className="text-text-muted text-sm">Personal Best: {personalBest}</p>
              )}
            </div>

            {/* Rewards */}
            <div className="flex items-center justify-center gap-8 mb-8">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-warning mb-1">
                  <Star className="w-5 h-5" />
                  <span className="text-2xl font-bold text-text-primary">+{gameXP}</span>
                </div>
                <p className="text-text-muted text-sm">XP Earned</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-yellow-400 mb-1">
                  <Coins className="w-5 h-5" />
                  <span className="text-2xl font-bold text-text-primary">+{gameCoins}</span>
                </div>
                <p className="text-text-muted text-sm">Coins Earned</p>
              </div>
            </div>

            {/* Leaderboard Preview */}
            {leaderboard.length > 0 && (
              <div className="glass-panel rounded-xl p-4 mb-6 border border-slate-200">
                <h3 className="text-text-primary font-semibold mb-3 flex items-center gap-2">
                  <Crown className="w-5 h-5 text-warning" />
                  Top Players
                </h3>
                <div className="space-y-2">
                  {leaderboard.slice(0, 5).map((entry, index) => (
                    <div
                      key={entry.id}
                      className={cn(
                        "flex items-center gap-3 p-2 rounded-lg",
                        index === 0 && "bg-yellow-500/20",
                        index === 1 && "bg-gray-400/20",
                        index === 2 && "bg-orange-500/20"
                      )}
                    >
                      <span className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                        index === 0 ? "bg-yellow-500 text-black" :
                        index === 1 ? "bg-gray-400 text-black" :
                        index === 2 ? "bg-orange-500 text-white" :
                        "bg-surface-1 text-text-muted"
                      )}>
                        {index + 1}
                      </span>
                      <span className="flex-1 text-text-primary text-sm truncate">{entry.userName}</span>
                      <span className="text-warning font-bold">{entry.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => setGameState('playing')}
                className="flex-1 py-3 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-xl font-medium transition-all interactive flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Play Again
              </button>
              <button
                onClick={returnToMenu}
                className="flex-1 py-3 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-xl font-medium transition-all interactive flex items-center justify-center gap-2"
              >
                <Gamepad2 className="w-5 h-5" />
                All Games
              </button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return null;
}

// Header component
function Header({ onNavigate }) {
  return (
    <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
              <Gamepad2 className="w-8 h-8 text-primary" />
              Mini Games
            </h1>
            <p className="text-text-muted text-sm mt-1">Play and earn rewards!</p>
          </div>
          <button
            onClick={() => onNavigate('dashboard')}
            className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </header>
  );
}

// Reaction Test Game
function ReactionTestGame({ onComplete }) {
  const [state, setState] = useState('waiting'); // waiting, ready, clicked
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [round, setRound] = useState(1);
  const [totalScore, setTotalScore] = useState(0);
  const [rounds, setRounds] = useState(5);

  const handleClick = () => {
    if (state === 'waiting') {
      // Too early!
      setState('too-early');
      setTimeout(() => {
        setState('waiting');
        setTimeout(() => setState('ready'), Math.random() * 2000 + 1000);
      }, 1000);
    } else if (state === 'ready') {
      const time = Date.now() - startTime;
      setReactionTime(time);
      setState('clicked');

      // Calculate score (faster = more points, max 100 per round)
      const roundScore = Math.max(0, Math.min(100, Math.round(100 - (time / 10))));
      setTotalScore(prev => {
        const newTotal = prev + roundScore;
        if (round >= rounds) {
          onComplete(newTotal);
        }
        return newTotal;
      });

      setTimeout(() => {
        if (round < rounds) {
          setRound(round + 1);
          setState('waiting');
          setTimeout(() => setState('ready'), Math.random() * 3000 + 1000);
        }
      }, 1500);
    }
  };

  useEffect(() => {
    setTimeout(() => setState('ready'), Math.random() * 2000 + 1000);
  }, []);

  return (
    <div className="text-center">
      <p className="text-text-muted mb-4">Round {round} of {rounds}</p>
      <p className="text-text-primary mb-2">Click when the screen turns green!</p>

      <motion.div
        onClick={handleClick}
        className={cn(
          "w-64 h-64 mx-auto rounded-2xl flex items-center justify-center cursor-pointer transition-all",
          state === 'waiting' && "bg-red-500/20 border-4 border-red-500",
          state === 'ready' && "bg-green-500 shadow-lg shadow-green-500/50",
          state === 'clicked' && "bg-blue-500/20 border-4 border-blue-500",
          state === 'too-early' && "bg-yellow-500/20 border-4 border-yellow-500"
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {state === 'waiting' && <span className="text-text-primary text-xl">Wait...</span>}
        {state === 'ready' && <span className="text-text-primary text-xl font-bold">CLICK!</span>}
        {state === 'clicked' && (
          <div>
            <p className="text-text-primary text-2xl font-bold">{reactionTime}ms</p>
            <p className="text-text-muted">+{Math.round(100 - (reactionTime / 10))} points</p>
          </div>
        )}
        {state === 'too-early' && <span className="text-text-primary text-xl">Too Early!</span>}
      </motion.div>

      <p className="text-text-muted mt-4">Total Score: {totalScore}</p>
    </div>
  );
}

// Math Challenge Game
function MathChallengeGame({ onComplete }) {
  const [problem, setProblem] = useState({ num1: 0, num2: 0, operator: '+', answer: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const rounds = 10;

  useEffect(() => {
    generateProblem();
  }, []);

  const generateProblem = () => {
    const operators = ['+', '-', '×'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    let num1 = Math.floor(Math.random() * 20) + 1;
    let num2 = Math.floor(Math.random() * 20) + 1;

    if (operator === '-') {
      if (num1 < num2) [num1, num2] = [num2, num1];
    }
    if (operator === '×') {
      num1 = Math.floor(Math.random() * 10) + 1;
      num2 = Math.floor(Math.random() * 10) + 1;
    }

    let answer = operator === '+' ? num1 + num2 : operator === '-' ? num1 - num2 : num1 * num2;

    setProblem({ num1, num2, operator, answer });
    setUserAnswer('');
    setFeedback(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const correct = parseInt(userAnswer) === problem.answer;

    if (correct) {
      setScore(prev => {
        const newScore = prev + 10;
        if (round >= rounds) {
          onComplete(newScore);
        }
        return newScore;
      });
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      if (round < rounds) {
        setRound(round + 1);
        generateProblem();
      }
    }, 1000);
  };

  return (
    <div className="text-center max-w-md mx-auto">
      <p className="text-text-muted mb-4">Round {round} of {rounds}</p>

      <div className="glass-panel rounded-xl p-6 mb-6 border border-slate-200">
        <p className="text-6xl font-bold text-text-primary mb-4">
          {problem.num1} {problem.operator === '×' ? '×' : problem.operator} {problem.num2} = ?
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            autoFocus
            className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary text-center text-2xl focus:outline-none focus:border-primary"
            placeholder="?"
          />
        </form>
      </div>

      {feedback === 'correct' && (
        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-green-400 text-xl font-bold"
        >
          Correct! +10 points
        </motion.p>
      )}
      {feedback === 'wrong' && (
        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-red-400 text-xl"
        >
          Wrong! Answer was {problem.answer}
        </motion.p>
      )}

      <p className="text-text-muted mt-4">Score: {score}</p>
    </div>
  );
}

// Word Scramble Game
function WordScrambleGame({ onComplete }) {
  const words = ['QUEST', 'LEARN', 'BRAIN', 'STUDY', 'FOCUS', 'SMART', 'SKILL', 'GROWTH'];
  const [currentWord, setCurrentWord] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [userGuess, setUserGuess] = useState('');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const roundsTotal = 8;

  useEffect(() => {
    nextWord();
  }, []);

  const scrambleWord = (word) => {
    const arr = word.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('');
  };

  const nextWord = () => {
    const word = words[Math.floor(Math.random() * words.length)];
    setCurrentWord(word);
    setScrambled(scrambleWord(word));
    setUserGuess('');
    setFeedback(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const correct = userGuess.toUpperCase() === currentWord;

    if (correct) {
      setScore(prev => {
        const newScore = prev + 15;
        if (round >= roundsTotal) {
          onComplete(newScore);
        }
        return newScore;
      });
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      if (round < roundsTotal) {
        setRound(round + 1);
        nextWord();
      }
    }, 1000);
  };

  return (
    <div className="text-center max-w-md mx-auto">
      <p className="text-text-muted mb-4">Round {round} of {roundsTotal}</p>

      <div className="glass-panel rounded-xl p-6 mb-6 border border-slate-200">
        <p className="text-4xl font-bold text-text-primary tracking-widest mb-4">{scrambled}</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={userGuess}
            onChange={(e) => setUserGuess(e.target.value.toUpperCase())}
            autoFocus
            className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary text-center text-xl uppercase focus:outline-none focus:border-primary"
            placeholder="Your guess"
          />
        </form>
      </div>

      {feedback === 'correct' && (
        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-green-400 text-xl font-bold"
        >
          Correct! The word was {currentWord}
        </motion.p>
      )}
      {feedback === 'wrong' && (
        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-red-400 text-xl"
        >
          Wrong! The word was {currentWord}
        </motion.p>
      )}

      <p className="text-text-muted mt-4">Score: {score}</p>
    </div>
  );
}

// Memory Quiz Game
function MemoryQuizGame({ onComplete }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [round, setRound] = useState(1);
  const roundsTotal = 3;

  const symbols = ['🎮', '🎯', '⚡', '🏆', '⭐', '💎'];

  useEffect(() => {
    startRound();
  }, []);

  const startRound = () => {
    const roundSymbols = symbols.slice(0, 4 + round);
    const pairs = [...roundSymbols, ...roundSymbols];
    const shuffled = pairs
      .map((value) => ({ value, id: Math.random() }))
      .sort((a, b) => a.id - b.id)
      .map(({ value, id }, index) => ({ value, id: index, originalId: id }));

    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const handleCardClick = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      const [first, second] = newFlipped;

      if (cards[first].value === cards[second].value) {
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);

        // Check if round complete
        if (matched.length + 2 === cards.length) {
          setTimeout(() => {
            if (round < roundsTotal) {
              setRound(round + 1);
              startRound();
            } else {
              // Calculate score (fewer moves = better)
              const totalPairs = cards.length / 2;
              const maxScore = totalPairs * 20;
              const roundScore = Math.max(0, maxScore - (moves - totalPairs) * 2);
              onComplete(roundScore);
            }
          }, 1000);
        }
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  return (
    <div className="text-center">
      <p className="text-text-muted mb-2">Round {round} of {roundsTotal}</p>
      <p className="text-text-primary mb-4">Moves: {moves}</p>

      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            onClick={() => handleCardClick(index)}
            className={cn(
              "aspect-square rounded-xl flex items-center justify-center text-3xl cursor-pointer transition-all",
              flipped.includes(index) || matched.includes(index)
                ? "bg-primary/30 border-2 border-primary"
                : "bg-surface-1 border-2 border-slate-200 hover:border-primary/50"
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {flipped.includes(index) || matched.includes(index) ? card.value : '?'}
          </motion.div>
        ))}
      </div>

      {matched.length === cards.length && round === roundsTotal && (
        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-green-400 text-xl font-bold mt-4"
        >
          All Complete!
        </motion.p>
      )}
    </div>
  );
}

export default MiniGames;
