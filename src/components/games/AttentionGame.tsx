"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Target, Clock, Star, Trophy, CheckCircle, XCircle } from "lucide-react";
import { safeLocalStorage } from "@/lib/safe-storage";
import { playSound } from "@/lib/soundUtils";

interface AttentionGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

const colors = [
  { name: "ROJO", color: "text-red-500" },
  { name: "AZUL", color: "text-blue-500" },
  { name: "VERDE", color: "text-green-500" },
  { name: "AMARILLO", color: "text-yellow-500" },
  { name: "NARANJA", color: "text-orange-500" },
  { name: "PURPLE", color: "text-purple-500" },
];

const TOTAL_ROUNDS = 15;

export function AttentionGame({ onComplete, onBack }: AttentionGameProps) {
  const [gameState, setGameState] = useState<"intro" | "playing" | "result">("intro");
  const [currentWord, setCurrentWord] = useState("");
  const [currentColorClass, setCurrentColorClass] = useState("");
  const [correctColorName, setCorrectColorName] = useState("");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showFeedback, setShowFeedback] = useState<"correct" | "wrong" | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [loaded, setLoaded] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const roundRef = useRef(0);
  const scoreRef = useRef(0);
  const bestScoreRef = useRef<number | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Keep refs in sync
  useEffect(() => { roundRef.current = round; }, [round]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { bestScoreRef.current = bestScore; }, [bestScore]);

  // Load localStorage data on mount
  useEffect(() => {
    const loadData = () => {
      try {
        const saved = safeLocalStorage.getItem("attentionBestScore");
        if (saved) {
          const parsed = parseInt(saved);
          setBestScore(parsed);
          bestScoreRef.current = parsed;
        }
      } catch {
        // Ignore errors
      }
      setLoaded(true);
    };
    requestAnimationFrame(loadData);
  }, []);

  const generateRound = () => {
    const wordColor = colors[Math.floor(Math.random() * colors.length)];
    const textColor = colors[Math.floor(Math.random() * colors.length)];
    
    const sameChance = difficulty === "easy" ? 0.6 : difficulty === "medium" ? 0.3 : 0.1;
    const useSameColor = Math.random() < sameChance;
    
    setCurrentWord(wordColor.name);
    setCurrentColorClass(useSameColor ? wordColor.color : textColor.color);
    setCorrectColorName(useSameColor ? wordColor.name : textColor.name);
    
    const timePerRound = difficulty === "easy" ? 4 : difficulty === "medium" ? 3 : 2;
    setTimeLeft(timePerRound);
  };

  const nextRound = () => {
    if (roundRef.current >= TOTAL_ROUNDS) {
      endGame();
    } else {
      setRound((r) => r + 1);
      setShowFeedback(null);
      generateRound();
    }
  };

  const endGame = () => {
    playSound("complete");
    setGameState("result");
    const finalScore = scoreRef.current;
    const currentBest = bestScoreRef.current;
    
    if (!currentBest || finalScore > currentBest) {
      safeLocalStorage.setItem("attentionBestScore", finalScore.toString());
      setBestScore(finalScore);
    }
    setTimeout(() => onComplete(finalScore), 2000);
  };

  // Timer effect
  useEffect(() => {
    if (gameState !== "playing") return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, round]);

  // Handle timeout when timeLeft reaches 0
  useEffect(() => {
    if (gameState === "playing" && timeLeft === 0 && !showFeedback) {
      requestAnimationFrame(() => {
        playSound("error");
        setShowFeedback("wrong");
      });
      feedbackTimeoutRef.current = setTimeout(() => {
        nextRound();
      }, 500);
    }
  }, [gameState, timeLeft, showFeedback]);

  const handleAnswer = (colorName: string) => {
    if (showFeedback) return;
    
    if (colorName === correctColorName) {
      const timeBonus = timeLeft * 10;
      const difficultyBonus = difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 30;
      setScore((s) => s + timeBonus + difficultyBonus);
      setCorrectAnswers((c) => c + 1);
      playSound("success");
      setShowFeedback("correct");
    } else {
      playSound("error");
      setShowFeedback("wrong");
    }
    
    feedbackTimeoutRef.current = setTimeout(() => {
      nextRound();
    }, 500);
  };

  const startGame = () => {
    setGameState("playing");
    setRound(1);
    roundRef.current = 1;
    setScore(0);
    scoreRef.current = 0;
    setCorrectAnswers(0);
    setShowFeedback(null);
    generateRound();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    };
  }, []);

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  if (gameState === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mx-auto mb-4">
              <Target className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Test de Stroop</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center">
              Se mostrará una palabra escrita en un color. Debes identificar el COLOR de la tinta, 
              no la palabra escrita.
            </p>
            
            <div className="space-y-3">
              <p className="text-slate-300 text-sm font-medium">Selecciona dificultad:</p>
              <div className="grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <Button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={difficulty === d 
                      ? "bg-orange-500 hover:bg-orange-600 text-white" 
                      : "bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600"
                    }
                  >
                    {d === "easy" ? "Fácil" : d === "medium" ? "Medio" : "Difícil"}
                  </Button>
                ))}
              </div>
            </div>
            
            {bestScore && (
              <div className="flex items-center justify-center gap-2 text-yellow-400">
                <Trophy className="w-4 h-4" />
                <span>Mejor puntuación: {bestScore}</span>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button onClick={onBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button onClick={startGame} className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                Comenzar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === "result") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">¡Ronda Completada!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Puntuación</p>
                <p className="text-white font-bold text-2xl">{score}</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Correctas</p>
                <p className="text-white font-bold text-2xl">{correctAnswers}/{TOTAL_ROUNDS}</p>
              </div>
            </div>
            {(!bestScore || score > bestScore) && (
              <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/50 w-full justify-center py-2">
                <Star className="w-4 h-4 mr-2" /> ¡Nuevo récord!
              </Badge>
            )}
            <p className="text-slate-400 text-center">Volviendo al menú...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Header */}
      <div className="max-w-lg mx-auto w-full mb-6">
        <div className="flex items-center justify-between mb-4">
          <Button onClick={onBack} className="bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Salir
          </Button>
          <Badge variant="outline" className="border-orange-500/50 text-orange-300">
            {round}/{TOTAL_ROUNDS}
          </Badge>
        </div>
        
        <Progress value={(round / TOTAL_ROUNDS) * 100} className="h-2 mb-4" />
        
        <div className="flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-400" />
            <span className="text-white font-mono text-lg">{timeLeft}s</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-bold">{score}</span>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">
        <div className={`text-6xl sm:text-7xl font-black mb-12 transition-all duration-200 ${currentColorClass} ${
          showFeedback === "correct" ? "scale-110 opacity-70" : showFeedback === "wrong" ? "scale-90 opacity-70" : ""
        }`}>
          {currentWord}
        </div>

        {/* Feedback overlay */}
        {showFeedback && (
          <div className={`absolute inset-0 flex items-center justify-center pointer-events-none ${
            showFeedback === "correct" ? "bg-green-500/10" : "bg-red-500/10"
          }`}>
            {showFeedback === "correct" ? (
              <CheckCircle className="w-24 h-24 text-green-500/50" />
            ) : (
              <XCircle className="w-24 h-24 text-red-500/50" />
            )}
          </div>
        )}

        <p className="text-slate-400 mb-6">¿De qué color es la tinta?</p>

        <div className="grid grid-cols-3 gap-3 w-full">
          {colors.slice(0, 6).map((color) => (
            <Button
              key={color.name}
              onClick={() => handleAnswer(color.name)}
              className={`h-14 text-lg font-semibold transition-all ${
                showFeedback ? "opacity-50" : "hover:scale-105"
              } ${
                color.name === "ROJO" ? "bg-red-500/20 hover:bg-red-500/30 text-red-400 border-red-500/50" :
                color.name === "AZUL" ? "bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border-blue-500/50" :
                color.name === "VERDE" ? "bg-green-500/20 hover:bg-green-500/30 text-green-400 border-green-500/50" :
                color.name === "AMARILLO" ? "bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 border-yellow-500/50" :
                color.name === "NARANJA" ? "bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border-orange-500/50" :
                "bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 border-purple-500/50"
              } border`}
              disabled={!!showFeedback}
            >
              {color.name}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
