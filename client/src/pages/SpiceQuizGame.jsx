import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Flame, Trophy, CheckCircle2, XCircle, ArrowRight, RotateCcw, ArrowLeft, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { playSuccessFanfare } from '../utils/soundEffects';

export default function SpiceQuizGame() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table') || 'T05';

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [playerName] = useState('Table Guest');
  const [tableLeaderboard, setTableLeaderboard] = useState([
    { name: 'Aarav (Host)', score: 5, total: 5 },
    { name: 'Simran', score: 4, total: 5 },
    { name: 'Rohan', score: 3, total: 5 }
  ]);

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const res = await api.get('/games/questions');
        if (res.data.success && res.data.questions.length > 0) {
          setQuestions(res.data.questions);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadQuestions();

    const socket = getSocket();
    socket.emit('game:join', { restaurantId: restaurantSlug, tableNumber: tableParam, playerName });

    const handleScoreUpdate = (data) => {
      setTableLeaderboard(prev => {
        const filtered = prev.filter(p => p.name !== data.playerName);
        return [...filtered, data].sort((a, b) => b.score - a.score);
      });
    };

    socket.on('game:leaderboard_update', handleScoreUpdate);
    return () => {
      socket.off('game:leaderboard_update', handleScoreUpdate);
    };
  }, [restaurantSlug, tableParam]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (key) => {
    if (isAnswered) return;
    setSelectedOption(key);
    setIsAnswered(true);

    const isCorrect = key === currentQ.correctOption;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      playSuccessFanfare();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });

      // Broadcast score to table room
      const socket = getSocket();
      socket.emit('game:submit_score', {
        restaurantId: restaurantSlug,
        tableNumber: tableParam,
        playerName,
        score: score + (selectedOption === currentQ.correctOption ? 1 : 0),
        total: questions.length
      });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  return (
    <div className="p-4 space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-[#1e1e24]">
        <Link
          to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableParam}`}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Menu</span>
        </Link>
        <span className="text-xs font-mono text-zinc-400 bg-[#141417] border border-[#232328] px-2.5 py-0.5 rounded flex items-center gap-1.5">
          <Flame className="w-3 h-3 text-amber-500" />
          <span>Table {tableParam} Quiz</span>
        </span>
      </div>

      {isFinished ? (
        <div className="p-5 rounded-xl bg-[#141417] border border-[#202025] text-center space-y-4 animate-in fade-in">
          <div className="w-14 h-14 rounded-full bg-amber-950/40 border border-amber-600/40 text-amber-400 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>

          <div>
            <span className="text-[11px] font-medium text-amber-400 uppercase tracking-wider">Quiz Completed</span>
            <h3 className="text-lg font-semibold text-zinc-100 mt-0.5">Spice Master</h3>
            <p className="text-xs text-zinc-400 mt-0.5 font-mono">
              Score: <span className="text-zinc-100 font-semibold">{score}</span> / {questions.length}
            </p>
          </div>

          {/* Table Leaderboard */}
          <div className="p-3 rounded-lg bg-[#101012] border border-[#1e1e24] text-left space-y-2">
            <div className="flex items-center justify-between border-b border-[#1c1c22] pb-1.5">
              <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-zinc-400" /> Table {tableParam} Scores
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">Live</span>
            </div>

            <div className="space-y-1 text-xs">
              {tableLeaderboard.map((player, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-[#16161a] last:border-0">
                  <span className="text-zinc-400">
                    #{idx + 1} {player.name}
                  </span>
                  <span className="font-mono text-zinc-200">{player.score}/{player.total} pts</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleRestart}
              className="flex-1 py-2 px-3 rounded-lg bg-[#18181c] border border-[#27272f] hover:bg-[#232328] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Play again</span>
            </button>

            <Link
              to={`/restaurant/${restaurantSlug || 'zaika'}/menu?table=${tableParam}`}
              className="flex-1 py-2 px-3 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
            >
              <span>Back to menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        currentQ && (
          <div className="space-y-3">
            {/* Question Progress Header */}
            <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span>Question {currentIndex + 1} of {questions.length}</span>
              <span className="text-zinc-300">Score: {score}</span>
            </div>

            <div className="w-full h-1 rounded-full bg-[#1c1c22] overflow-hidden">
              <div
                className="h-full bg-zinc-400 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Question Card */}
            <div className="p-4 rounded-xl bg-[#141417] border border-[#202025] space-y-3.5">
              <h3 className="text-sm font-medium text-zinc-100 leading-relaxed">
                {currentQ.question}
              </h3>

              {/* Options */}
              <div className="space-y-2">
                {[
                  { key: 'a', text: currentQ.optionA },
                  { key: 'b', text: currentQ.optionB },
                  { key: 'c', text: currentQ.optionC },
                  { key: 'd', text: currentQ.optionD }
                ].map((opt) => {
                  let btnStyle = 'bg-[#101012] border-[#222228] text-zinc-300 hover:border-[#2e2e36]';
                  let icon = null;

                  if (isAnswered) {
                    if (opt.key === currentQ.correctOption) {
                      btnStyle = 'bg-emerald-950/40 border-emerald-600/60 text-emerald-300 font-medium';
                      icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />;
                    } else if (selectedOption === opt.key) {
                      btnStyle = 'bg-rose-950/40 border-rose-600/60 text-rose-300 font-medium';
                      icon = <XCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />;
                    } else {
                      btnStyle = 'bg-[#101012]/40 border-[#1c1c22] text-zinc-600';
                    }
                  }

                  return (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectOption(opt.key)}
                      disabled={isAnswered}
                      className={`w-full p-2.5 rounded-lg border text-left text-xs flex items-center justify-between gap-2.5 transition ${btnStyle}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded bg-[#18181c] border border-[#26262e] flex items-center justify-center text-[10px] uppercase font-mono text-zinc-400">
                          {opt.key}
                        </span>
                        <span className="leading-snug">{opt.text}</span>
                      </div>
                      {icon}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next button */}
              {isAnswered && (
                <div className="pt-2.5 border-t border-[#1e1e24] space-y-2.5 animate-in fade-in">
                  <div className="p-2.5 rounded-lg bg-[#101012] border border-[#1e1e24] text-xs text-zinc-400 leading-relaxed">
                    <span className="font-medium text-zinc-300 block mb-0.5">Chef's Culinary Note:</span>
                    {currentQ.explanation}
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full py-2.5 px-3 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition active:translate-y-px"
                  >
                    <span>{currentIndex + 1 === questions.length ? 'View results' : 'Next question'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}
