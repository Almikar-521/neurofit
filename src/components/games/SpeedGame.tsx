"use client";
import { safeLocalStorage } from "@/lib/safe-storage";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Zap, Star, Trophy, Clock, Target, AlertTriangle } from "lucide-react";
import { playSound } from "@/lib/soundUtils";

interface SpeedGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

const TOTAL_ROUNDS = 10;

export function SpeedGame({ onComplete, onBack }: SpeedGameProps) {
  const [gameState, setGameState] = useState<"intro" | "waiting" | "ready" | "clicked" | "tooEarly" | "result">("intro");
  const [round, setRound] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [currentReactionTime, setCurrentReactionTime] = useState<number | null>(null);
  const [bestReaction, setBestReaction] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const saved = safeLocalStorage.getItem("speedBestReaction");
      return saved ? parseInt(saved) : null;
    }
    return null;
  });
  const [averageReaction, setAverageReaction] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (gameState === "waiting") {
      // Random delay between 1.5 and 5 seconds
      const delay = 1500 + Math.random() * 3500;
      timerRef.current = setTimeout(() => {
        setGameState("ready");
        startTimeRef.current = Date.now();
      }, delay);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [gameState]);

  const handleClick = () => {
    if (gameState === "waiting") {
      // Clicked too early
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      playSound("error");
      setGameState("tooEarly");
      setTimeout(() => {
        startNextRound();
      }, 1500);
    } else if (gameState === "ready") {
      // Calculate reaction time
      const reactionTime = Date.now() - startTimeRef.current;
      setCurrentReactionTime(reactionTime);
      setReactionTimes((prev) => [...prev, reactionTime]);
      
      // Calculate score based on reaction time
      const roundScore = Math.max(10, Math.round(500 - reactionTime / 2));
      setScore((s) => s + roundScore);
      
      playSound("success");
      setGameState("clicked");
      
      setTimeout(() => {
        startNextRound();
      }, 1000);
    }
  };

  const startNextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      endGame();
    } else {
      setRound((r) => r + 1);
      setCurrentReactionTime(null);
      setGameState("waiting");
    }
  };

  const startGame = () => {
    setGameState("waiting");
    setRound(1);
    setReactionTimes([]);
    setCurrentReactionTime(null);
    setScore(0);
  };

  const endGame = () => {
    const avg = reactionTimes.length > 0 
      ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
      : 0;
    setAverageReaction(avg);
    
    const best = reactionTimes.length > 0 ? Math.min(...reactionTimes) : 0;
    if (!bestReaction || best < bestReaction) {
      safeLocalStorage.setItem("speedBestReaction", best.toString());
      setBestReaction(best);
    }
    
    playSound("complete");
    setGameState("result");
    setTimeout(() => onComplete(score), 2500);
  };

  const getReactionFeedback = (time: number) => {
    if (time < 200) return { text: "¡Increíble!", color: "text-green-400" };
    if (time < 250) return { text: "¡Excelente!", color: "text-green-400" };
    if (time < 300) return { text: "¡Muy bien!", color: "text-yellow-400" };
    if (time < 400) return { text: "Bien", color: "text-yellow-400" };
    return { text: "Puedes mejorar", color: "text-orange-400" };
  };

  if (gameState === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mx-auto mb-4">
              <Zap className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Velocidad de Reacción</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <p className="text-slate-400 text-center">
                Cuando la pantalla se ponga <span className="text-green-400 font-semibold">VERDE</span>, 
                haz clic lo más rápido posible.
              </p>
              <p className="text-slate-500 text-sm text-center">
                ⚠️ No hagas clic antes de que cambie de color
              </p>
            </div>
            
            {bestReaction && (
              <div className="flex items-center justify-center gap-2 text-yellow-400">
                <Trophy className="w-4 h-4" />
                <span>Mejor tiempo: {bestReaction}ms</span>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button variant="outline" onClick={onBack} className="flex-1 border-slate-600 text-slate-300">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button onClick={startGame} className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600">
                Comenzar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === "result") {
    const best = reactionTimes.length > 0 ? Math.min(...reactionTimes) : 0;
    const avg = averageReaction || 0;
    
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">¡Completado!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Puntuación</p>
                <p className="text-white font-bold text-2xl">{score}</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Rondas</p>
                <p className="text-white font-bold text-2xl">{reactionTimes.length}/{TOTAL_ROUNDS}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Mejor tiempo</p>
                <p className="text-green-400 font-bold text-xl">{best}ms</p>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Promedio</p>
                <p className="text-blue-400 font-bold text-xl">{avg}ms</p>
              </div>
            </div>
            
            {(!bestReaction || best < bestReaction) && (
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
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <Button variant="ghost" onClick={onBack} className="text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Salir
          </Button>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-yellow-500/50 text-yellow-300">
              {round}/{TOTAL_ROUNDS}
            </Badge>
            <Badge variant="outline" className="border-green-500/50 text-green-300">
              <Star className="w-3 h-3 mr-1" />
              {score}
            </Badge>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div 
        className="flex-1 flex flex-col items-center justify-center cursor-pointer select-none"
        onClick={handleClick}
      >
        {gameState === "waiting" && (
          <div className="text-center">
            <div className="w-48 h-48 rounded-full bg-red-500/20 border-4 border-red-500 flex items-center justify-center mb-8 mx-auto animate-pulse">
              <span className="text-red-400 text-4xl font-black">ESPERA</span>
            </div>
            <p className="text-slate-400 text-lg">Cuando se ponga verde, ¡haz clic!</p>
          </div>
        )}

        {gameState === "ready" && (
          <div className="text-center">
            <div className="w-48 h-48 rounded-full bg-green-500/30 border-4 border-green-500 flex items-center justify-center mb-8 mx-auto animate-[pulse_0.3s_ease-in-out_infinite]">
              <Zap className="w-20 h-20 text-green-400" />
            </div>
            <p className="text-green-400 text-2xl font-bold animate-pulse">¡AHORA!</p>
          </div>
        )}

        {gameState === "clicked" && currentReactionTime && (
          <div className="text-center">
            <div className="w-48 h-48 rounded-full bg-blue-500/20 border-4 border-blue-500 flex items-center justify-center mb-8 mx-auto">
              <div className="text-center">
                <p className="text-blue-400 text-4xl font-black">{currentReactionTime}ms</p>
                <p className={`text-lg mt-2 ${getReactionFeedback(currentReactionTime).color}`}>
                  {getReactionFeedback(currentReactionTime).text}
                </p>
              </div>
            </div>
            <p className="text-slate-400">Preparando siguiente ronda...</p>
          </div>
        )}

        {gameState === "tooEarly" && (
          <div className="text-center">
            <div className="w-48 h-48 rounded-full bg-orange-500/20 border-4 border-orange-500 flex items-center justify-center mb-8 mx-auto">
              <AlertTriangle className="w-20 h-20 text-orange-400" />
            </div>
            <p className="text-orange-400 text-2xl font-bold">¡Muy pronto!</p>
            <p className="text-slate-400 mt-2">Espera a que la pantalla se ponga verde</p>
          </div>
        )}
      </div>
    </div>
  );
}
