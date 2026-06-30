/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { getTranslation } from '../languages';
import { EcoCard, QuizQuestion } from '../types';
import { 
  Award, 
  Gamepad2, 
  RefreshCw, 
  Video, 
  CheckCircle, 
  HelpCircle, 
  ShieldAlert, 
  Compass, 
  Lock, 
  BookOpen, 
  Clock, 
  Check, 
  X,
  Play,
  Flame,
  Volume2
} from 'lucide-react';

interface ArcadeGamesProps {
  language: string;
  civicCoins: number;
  energyTurns: number;
  onUpdateCoins: (coins: number) => void;
  onUpdateEnergy: (energy: number) => void;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'Q-01',
    question: 'Under Indian municipal acts, which official is direct in-charge of maintaining public safety regarding high-voltage street poles?',
    options: [
      'District Collector',
      'Ward Junior Engineer / Lineman',
      'State Highway Chairman',
      'Panchayat Sarpanch'
    ],
    correctIndex: 1,
    explanation: 'The Ward Junior Engineer handles localized grid telemetry and physical wire inspections directly.'
  },
  {
    id: 'Q-02',
    question: 'What is the dynamic byte threshold set by Jann Chetna for submitting genuine civic proofs via local file systems?',
    options: [
      '10MB maximum allocation',
      'No allocation limit',
      'Target 5MB allocation limit',
      '100KB thumbnail only'
    ],
    correctIndex: 2,
    explanation: 'To optimize server loading speeds, Jann Chetna validates file uploads strictly within a target 5MB allocation limit.'
  },
  {
    id: 'Q-03',
    question: 'In animal welfare protocols, what action is recommended when encountering stray dogs on municipal expressways?',
    options: [
      'Report coordinates to Animal Welfare team & place reflecting ear-tags',
      'Try to run them off with firecrackers',
      'Adopt immediately inside high-speed lanes',
      'Do nothing, highway is not under local ward authority'
    ],
    correctIndex: 0,
    explanation: 'Fostering safety with reflective tags helps drivers spot them while volunteers coordinate humane shelter transportation.'
  }
];

const CARD_ASSETS = [
  { pairId: 1, icon: '🌳', name: 'Planted Tree' },
  { pairId: 2, icon: '⚡', name: 'Safe Cabling' },
  { pairId: 3, icon: '🐕', name: 'Stray Rescue' },
  { pairId: 4, icon: '🗑️', name: 'Recycle Bin' },
  { pairId: 5, icon: '💡', name: 'Solar Light' },
  { pairId: 6, icon: '🚲', name: 'Green Path' }
];

export default function ArcadeGames({
  language,
  civicCoins,
  energyTurns,
  onUpdateCoins,
  onUpdateEnergy
}: ArcadeGamesProps) {
  // Game Selector states
  const [selectedGame, setSelectedGame] = useState<'match' | 'quiz' | null>(null);
  
  // Gaming session counting for ad loop trigger
  const [sessionCounter, setSessionCounter] = useState(0);
  const [showAdIntermission, setShowAdIntermission] = useState(false);
  const [adTimer, setAdTimer] = useState(5);

  // ECO-MATCH CARD GAME STATES
  const [cards, setCards] = useState<EcoCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<EcoCard[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [showCardVictory, setShowCardVictory] = useState(false);
  const [matchCount, setMatchCount] = useState(0);

  // NAGRIK QUIZ GAME STATES
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [showQuizVictory, setShowQuizVictory] = useState(false);

  // Init Match Card Game
  const initCardGame = () => {
    // Generate matched pairs
    const deck: EcoCard[] = [];
    const doubleAssets = [...CARD_ASSETS, ...CARD_ASSETS];
    
    // Deterministic shuffle simulation
    const shuffled = doubleAssets
      .map((item, idx) => ({ ...item, uniqueId: idx }))
      .sort(() => Math.random() - 0.5);

    shuffled.forEach((asset, idx) => {
      deck.push({
        id: idx,
        pairId: asset.pairId,
        icon: asset.icon,
        name: asset.name,
        isFlipped: false,
        isMatched: false
      });
    });

    setCards(deck);
    setSelectedCards([]);
    setIsLocked(false);
    setShowCardVictory(false);
    setMatchCount(0);
  };

  // Start Card Game
  const handleStartCardGame = () => {
    if (energyTurns <= 0) {
      triggerAdIntermission();
      return;
    }
    onUpdateEnergy(energyTurns - 1);
    initCardGame();
    setSelectedGame('match');
  };

  // Handle Card Click
  const handleCardClick = (clickedCard: EcoCard) => {
    if (isLocked || clickedCard.isFlipped || clickedCard.isMatched) return;

    // Flip clicked card
    const updatedCards = cards.map(c => 
      c.id === clickedCard.id ? { ...c, isFlipped: true } : c
    );
    setCards(updatedCards);

    const newSelection = [...selectedCards, clickedCard];
    setSelectedCards(newSelection);

    if (newSelection.length === 2) {
      setIsLocked(true);
      const [first, second] = newSelection;

      if (first.pairId === second.pairId) {
        // MATCH FOUND
        setTimeout(() => {
          setCards(prevCards => 
            prevCards.map(c => 
              c.pairId === first.pairId ? { ...c, isMatched: true, isFlipped: true } : c
            )
          );
          setMatchCount(prev => {
            const nextMatch = prev + 1;
            if (nextMatch === CARD_ASSETS.length) {
              // VICTORY!
              setShowCardVictory(true);
              onUpdateCoins(100); // 100 coin victory bonus
              incrementSession();
            }
            return nextMatch;
          });
          setSelectedCards([]);
          setIsLocked(false);
        }, 300);
      } else {
        // NO MATCH - automated 800ms delay timer triggers flip down
        setTimeout(() => {
          setCards(prevCards => 
            prevCards.map(c => 
              c.id === first.id || c.id === second.id 
                ? { ...c, isFlipped: false } 
                : c
            )
          );
          setSelectedCards([]);
          setIsLocked(false);
        }, 800);
      }
    }
  };

  // Start Quiz Game
  const handleStartQuizGame = () => {
    if (energyTurns <= 0) {
      triggerAdIntermission();
      return;
    }
    onUpdateEnergy(energyTurns - 1);
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setQuizScore(0);
    setShowQuizVictory(false);
    setSelectedGame('quiz');
  };

  // Submit Quiz Question Option
  const handleQuizSubmit = () => {
    if (selectedOptionIndex === null) return;
    
    const isCorrect = selectedOptionIndex === QUIZ_QUESTIONS[currentQuestionIndex].correctIndex;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
    setIsSubmitted(true);
  };

  // Handle Quiz Next Question or scoring summary dialog
  const handleQuizNext = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < QUIZ_QUESTIONS.length) {
      // Safely progress question index
      setCurrentQuestionIndex(nextIndex);
      setSelectedOptionIndex(null);
      setIsSubmitted(false);
    } else {
      // safely route user to a scoring summary dialog instead of trying to load non-existent questions
      setShowQuizVictory(true);
      // Give coins based on score: 50 coins per correct answer
      onUpdateCoins(quizScore * 50);
      incrementSession();
    }
  };

  // Track completed gameplay sessions to trigger smart ad intermissions
  const incrementSession = () => {
    setSessionCounter(prev => {
      const nextSession = prev + 1;
      if (nextSession >= 2) {
        // Trigger ad intermission
        setTimeout(() => {
          triggerAdIntermission();
        }, 1500);
      }
      return nextSession;
    });
  };

  // Fullscreen 5-second sponsor video placeholder
  const triggerAdIntermission = () => {
    setShowAdIntermission(true);
    setAdTimer(5);
  };

  // Ad countdown loop
  useEffect(() => {
    if (showAdIntermission && adTimer > 0) {
      const timer = setTimeout(() => {
        setAdTimer(adTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (showAdIntermission && adTimer === 0) {
      // Completed, restore energy and reset sessions
      setShowAdIntermission(false);
      onUpdateEnergy(3);
      setSessionCounter(0);
    }
  }, [showAdIntermission, adTimer]);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-md border border-neutral-100 animate-fade-in relative">
      
      {/* Sponsor Countdown Ad Interrupt Window */}
      {showAdIntermission && (
        <div className="absolute inset-0 z-50 bg-neutral-950/95 rounded-3xl p-8 flex flex-col items-center justify-center text-center text-white animate-fade-in">
          <div className="w-16 h-16 bg-emerald-600/20 text-emerald-400 rounded-full flex items-center justify-center mb-6 border border-emerald-500/30 animate-pulse">
            <Video className="w-8 h-8" />
          </div>
          
          <span className="text-[10px] bg-emerald-900/50 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 font-mono font-bold tracking-widest uppercase mb-2">
            Sponsor Video Intermission
          </span>
          <h3 className="text-2xl font-black font-sans mb-2">
            Supporting Clean Energy Initiatives
          </h3>
          <p className="text-xs text-neutral-400 max-w-md mb-8">
            This quick message is sponsored by the Unified Green Trust Fund of India, matching municipal hazard resolutions with tree plantings.
          </p>

          <div className="relative w-24 h-24 flex items-center justify-center mb-6">
            <svg className="w-full h-full transform -rotate-90">
              <circle 
                cx="48" 
                cy="48" 
                r="40" 
                className="stroke-neutral-800 fill-none" 
                strokeWidth="6"
              />
              <circle 
                cx="48" 
                cy="48" 
                r="40" 
                className="stroke-emerald-500 fill-none transition-all duration-1000" 
                strokeWidth="6"
                strokeDasharray={251.2}
                strokeDashoffset={251.2 - (251.2 * adTimer) / 5}
              />
            </svg>
            <span className="absolute text-3xl font-black font-mono text-white">
              {adTimer}
            </span>
          </div>

          <p className="text-xs font-mono text-emerald-400">
            Your next turn unlocks in {adTimer} seconds...
          </p>
        </div>
      )}

      {/* Main header block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-100 pb-5 mb-6">
        <div>
          <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-emerald-600" />
            {getTranslation('arcade', language)}
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Play interactive games on civic responsibilities to replenish resources and earn exclusive rewards.
          </p>
        </div>

        {/* Dynamic game pacing attributes */}
        <div className="flex gap-3 mt-4 sm:mt-0">
          <div className="bg-neutral-50 px-3.5 py-2 rounded-xl border border-neutral-100 flex items-center gap-2 text-xs font-mono">
            <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
            <div>
              <span className="block text-[9px] text-neutral-400 leading-none">ENERGY TURNS</span>
              <span className="text-neutral-800 font-bold">{energyTurns}/3 turns</span>
            </div>
          </div>
          
          <div className="bg-neutral-50 px-3.5 py-2 rounded-xl border border-neutral-100 flex items-center gap-2 text-xs font-mono">
            <Award className="w-4 h-4 text-amber-500" />
            <div>
              <span className="block text-[9px] text-neutral-400 leading-none">SESSION ROUNDS</span>
              <span className="text-neutral-800 font-bold">{sessionCounter}/2 played</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode A: Game Selector Dashboard */}
      {selectedGame === null && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          
          {/* Card Game Entry Block */}
          <div className="p-6 bg-emerald-50/50 border border-emerald-100/80 rounded-2xl flex flex-col justify-between hover:shadow-lg transition-all group">
            <div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Puzzle Matcher
              </span>
              <h4 className="text-lg font-bold text-neutral-900 mt-3 flex items-center gap-1.5">
                Eco-Match Challenge
              </h4>
              <p className="text-xs text-neutral-600 mt-2">
                Flip cards to match critical municipal safety icons. Complete the matching board safely to earn +100 Civic Coins.
              </p>
              
              <ul className="text-[11px] text-neutral-500 space-y-1.5 mt-4 font-mono">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Matches: 6 dynamic pairs
                </li>
                <li className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> 800ms automated reset protection
                </li>
              </ul>
            </div>

            <button
              onClick={handleStartCardGame}
              disabled={energyTurns <= 0}
              className="mt-6 w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-200 text-white font-bold py-2.5 rounded-xl transition-all shadow-md group-hover:scale-[1.01] flex items-center justify-center gap-2"
            >
              Play Eco-Match
              <Play className="w-4 h-4 fill-white text-white" />
            </button>
          </div>

          {/* Quiz Game Entry Block */}
          <div className="p-6 bg-emerald-50/50 border border-emerald-100/80 rounded-2xl flex flex-col justify-between hover:shadow-lg transition-all group">
            <div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Civic Literacy
              </span>
              <h4 className="text-lg font-bold text-neutral-900 mt-3 flex items-center gap-1.5">
                Nagrik Quiz
              </h4>
              <p className="text-xs text-neutral-600 mt-2">
                Challenge your knowledge on Indian municipal acts, ward operations, and volunteer hazards protocols. Earning up to +150 Coins.
              </p>
              
              <ul className="text-[11px] text-neutral-500 space-y-1.5 mt-4 font-mono">
                <li className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" /> Deterministic 3-Question Matrix
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" /> Out-of-bounds crash protection
                </li>
              </ul>
            </div>

            <button
              onClick={handleStartQuizGame}
              disabled={energyTurns <= 0}
              className="mt-6 w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-200 text-white font-bold py-2.5 rounded-xl transition-all shadow-md group-hover:scale-[1.01] flex items-center justify-center gap-2"
            >
              Play Nagrik Quiz
              <Play className="w-4 h-4 fill-white text-white" />
            </button>
          </div>

        </div>
      )}

      {/* Mode B: Eco-Match Card Game Play Arena */}
      {selectedGame === 'match' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <span className="text-xs font-bold text-emerald-800 font-mono">
              BOARD TELEMETRY: MATCHED {matchCount} OF {CARD_ASSETS.length} PAIRS
            </span>
            <button
              onClick={() => setSelectedGame(null)}
              className="text-xs text-neutral-500 hover:text-neutral-800 font-bold"
            >
              Quit Board
            </button>
          </div>

          {/* Card Grid Layout */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 max-w-xl mx-auto py-4">
            {cards.map((card) => {
              const showIcon = card.isFlipped || card.isMatched;
              return (
                <button
                  key={card.id}
                  onClick={() => handleCardClick(card)}
                  disabled={card.isMatched || isLocked}
                  style={{ height: '80px' }}
                  className={`rounded-2xl flex flex-col items-center justify-center transition-all duration-300 transform border-2 relative ${
                    card.isMatched
                      ? 'bg-emerald-50 border-emerald-200 opacity-60 text-emerald-800'
                      : card.isFlipped
                      ? 'bg-white border-emerald-500 rotate-y-180 shadow-md scale-102'
                      : 'bg-emerald-700 border-white hover:bg-emerald-800 cursor-pointer shadow-sm hover:-translate-y-0.5'
                  }`}
                >
                  {showIcon ? (
                    <div className="text-center animate-fade-in">
                      <span className="text-2xl block">{card.icon}</span>
                      <span className="text-[9px] font-bold block mt-1 tracking-tight text-neutral-600 font-sans leading-none">
                        {card.name}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white">
                      <Compass className="w-5 h-5 animate-pulse" />
                    </div>
                  )}

                  {card.isMatched && (
                    <span className="absolute top-1 right-1.5 text-[8px] font-bold text-emerald-600 bg-emerald-100 rounded px-1 font-mono">
                      MATCH
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Victory Dialog Overlay */}
          {showCardVictory && (
            <div className="bg-emerald-50 border-2 border-emerald-200 p-6 rounded-2xl text-center max-w-md mx-auto space-y-4 animate-fade-in shadow-xl shadow-emerald-100">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow">
                <CheckCircle className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h4 className="text-lg font-black text-emerald-950 font-sans">Board Fully Resolved!</h4>
                <p className="text-xs text-emerald-700 mt-1">
                  Magnificent. Your matching telemetry is verified. You have earned a completion bonus of <span className="font-bold">+100 Civic Coins</span>.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={initCardGame}
                  className="flex-1 bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50 font-semibold py-2 rounded-xl text-xs transition-all"
                >
                  Play Board Again
                </button>
                <button
                  onClick={() => setSelectedGame(null)}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 rounded-xl text-xs transition-all shadow"
                >
                  Return to Arcade
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode C: Nagrik Quiz Play Arena */}
      {selectedGame === 'quiz' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <span className="text-xs font-bold text-emerald-800 font-mono">
              NAGRIK CHALLENGE: QUESTION {currentQuestionIndex + 1} OF {QUIZ_QUESTIONS.length}
            </span>
            <button
              onClick={() => setSelectedGame(null)}
              className="text-xs text-neutral-500 hover:text-neutral-800 font-bold"
            >
              Quit Quiz
            </button>
          </div>

          {!showQuizVictory ? (
            <div className="space-y-6">
              {/* Question Text block */}
              <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-100">
                <h4 className="text-sm font-bold text-neutral-800 font-sans leading-relaxed">
                  {QUIZ_QUESTIONS[currentQuestionIndex].question}
                </h4>
              </div>

              {/* Options selection stack */}
              <div className="space-y-2">
                {QUIZ_QUESTIONS[currentQuestionIndex].options.map((opt, oIdx) => {
                  const isSelected = selectedOptionIndex === oIdx;
                  const isCorrect = oIdx === QUIZ_QUESTIONS[currentQuestionIndex].correctIndex;
                  
                  let optionStyle = 'bg-white border-neutral-200 hover:bg-neutral-50 hover:border-emerald-500/50';
                  if (isSelected && !isSubmitted) {
                    optionStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500 text-emerald-950 font-bold';
                  } else if (isSubmitted) {
                    if (isCorrect) {
                      optionStyle = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                    } else if (isSelected) {
                      optionStyle = 'bg-red-50 border-red-300 text-red-950';
                    } else {
                      optionStyle = 'bg-white border-neutral-100 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setSelectedOptionIndex(oIdx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs transition-all flex items-center justify-between ${optionStyle}`}
                    >
                      <span>{opt}</span>
                      {isSubmitted && isCorrect && <Check className="w-4 h-4 text-emerald-600" />}
                      {isSubmitted && isSelected && !isCorrect && <X className="w-4 h-4 text-red-600" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation text */}
              {isSubmitted && (
                <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl text-[11px] text-emerald-800 font-mono">
                  <span className="font-bold block uppercase tracking-wider mb-1">AI EXPLANATION FEEDBACK</span>
                  {QUIZ_QUESTIONS[currentQuestionIndex].explanation}
                </div>
              )}

              {/* Quiz flow buttons (prevent boundary crash exceptions by disabling next until option selected) */}
              <div className="flex justify-end gap-3 pt-3">
                {!isSubmitted ? (
                  <button
                    onClick={handleQuizSubmit}
                    disabled={selectedOptionIndex === null}
                    className="bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-100 disabled:text-neutral-400 text-white font-bold py-2 px-6 rounded-xl text-xs transition-all shadow"
                  >
                    Confirm Answer
                  </button>
                ) : (
                  <button
                    onClick={handleQuizNext}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-6 rounded-xl text-xs transition-all shadow flex items-center gap-1"
                  >
                    {currentQuestionIndex === QUIZ_QUESTIONS.length - 1 ? 'Show Summary' : 'Proceed Next'}
                    <CheckCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

            </div>
          ) : (
            // Safe Scoring summary dialog instead of loading non-existent questions
            <div className="bg-emerald-50 border-2 border-emerald-200 p-6 rounded-2xl text-center max-w-md mx-auto space-y-5 animate-fade-in shadow-xl shadow-emerald-100">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-black text-emerald-950 font-sans">Nagrik Challenge Finished!</h4>
                <p className="text-xs text-emerald-700 mt-1">
                  You scored <span className="font-bold">{quizScore} out of {QUIZ_QUESTIONS.length}</span> correct answers. 
                </p>
                <p className="text-xs text-emerald-800 mt-2 font-semibold">
                  Dynamic Reward payout: <span className="font-bold text-emerald-950">+{quizScore * 50} Civic Coins</span>
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleStartQuizGame}
                  className="flex-1 bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50 font-semibold py-2 rounded-xl text-xs transition-all"
                >
                  Retry Challenge
                </button>
                <button
                  onClick={() => setSelectedGame(null)}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 rounded-xl text-xs transition-all shadow"
                >
                  Return to Arcade
                </button>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
