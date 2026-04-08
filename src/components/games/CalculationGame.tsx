"use client";
import { safeLocalStorage } from "@/lib/safe-storage";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Calculator, Star, Trophy, Clock, CheckCircle, XCircle } from "lucide-react";
import { playSound } from "@/lib/soundUtils";

interface CalculationGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

const TOTAL_QUESTIONS = 15;

type Operation = "+" | "-" | "×" | "÷";

export function CalculationGame({ onComplete, onBack }: CalculationGameProps) {
  const [gameState, setGameState] = useState<"intro" | "playing" | "result">("intro");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showFeedback, setShowFeedback] = useState<"correct" | "wrong" | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const saved = safeLocalStorage.getItem("calculationBestScore");
      return saved ? parseInt(saved) : null;
    }
    return null;
  });
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [streak, setStreak] = useState(0);

  const generateQuestion = useCallback(() => {
    let num1: number, num2: number, operation: Operation, result: number;
    const operations: Operation[] = difficulty === "easy" 
      ? ["+", "-"] 
      : difficulty === "medium" 
        ? ["+", "-", "×"] 
        : ["+", "-", "×", "÷"];

    operation = operations[Math.floor(Math.random() * operations.length)];

    switch (operation) {
      case "+":
        num1 = Math.floor(Math.random() * (difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 50)) + 1;
        num2 = Math.floor(Math.random() * (difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 50)) + 1;
        result = num1 + num2;
        break;
      case "-":
        num1 = Math.floor(Math.random() * (difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 50)) + 1;
        num2 = Math.floor(Math.random() * num1) + 1;
        result = num1 - num2;
        break;
      case "×":
        num1 = Math.floor(Math.random() * (difficulty === "medium" ? 10 : 12)) + 1;
        num2 = Math.floor(Math.random() * (difficulty === "medium" ? 10 : 12)) + 1;
        result = num1 * num2;
        break;
      case "÷":
        num2 = Math.floor(Math.random() * 10) + 1;
        result = Math.floor(Math.random() * 10) + 1;
        num1 = num2 * result;
        break;
      default:
        num1 = 1;
        num2 = 1;
        result = 2;
    }

    setQuestion(`${num1} ${operation} ${num2}`);
    setCorrectAnswer(result);
    setAnswer("");
    setTimeLeft(difficulty === "easy" ? 15 : difficulty === "medium" ? 10 : 8);
  }, [difficulty]);

  useEffect(() => {
    if (gameState !== "playing") return;

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          handleTimeout();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, questionNumber]);

  const handleTimeout = () => {
    playSound("error");
    setShowFeedback("wrong");
    setStreak(0);
    setTimeout(() => {
      nextQuestion();
    }, 1000);
  };

  const nextQuestion = () => {
    if (questionNumber >= TOTAL_QUESTIONS) {
      endGame();
    } else {
      setQuestionNumber((q) => q + 1);
      setShowFeedback(null);
      generateQuestion();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer || showFeedback) return;

    const userAnswer = parseInt(answer);
    if (userAnswer === correctAnswer) {
      const timeBonus = timeLeft * 5;
      const streakBonus = streak * 10;
      const difficultyMultiplier = difficulty === "easy" ? 1 : difficulty === "medium" ? 1.5 : 2;
      const points = Math.round((50 + timeBonus + streakBonus) * difficultyMultiplier);
      
      setScore((s) => s + points);
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      playSound("success");
      setShowFeedback("correct");
    } else {
      setStreak(0);
      playSound("error");
      setShowFeedback("wrong");
    }

    setTimeout(() => {
      nextQuestion();
    }, 800);
  };

  const startGame = () => {
    setGameState("playing");
    setQuestionNumber(1);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setShowFeedback(null);
    generateQuestion();
  };

  const endGame = () => {
    playSound("complete");
    setGameState("result");
    if (!bestScore || score > bestScore) {
      safeLocalStorage.setItem("calculationBestScore", score.toString());
      setBestScore(score);
    }
    setTimeout(() => onComplete(score), 2500);
  };

  if (gameState === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center mx-auto mb-4">
              <Calculator className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Cálculo Mental</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center">
              Resuelve operaciones matemáticas antes de que se acabe el tiempo. 
              Las respuestas correctas rápidas dan más puntos.
            </p>
            
            <div className="space-y-3">
              <p className="text-slate-300 text-sm font-medium">Selecciona dificultad:</p>
              <div className="grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <Button
                    key={d}
                    variant={difficulty === d ? "default" : "outline"}
                    onClick={() => setDifficulty(d)}
                    className={difficulty === d 
                      ? "bg-green-500 hover:bg-green-600" 
                      : "border-slate-600 text-slate-300"
                    }
                  >
                    {d === "easy" ? "Fácil" : d === "medium" ? "Medio" : "Difícil"}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-slate-500 text-center">
                {difficulty === "easy" ? "Sumas y restas" : 
                 difficulty === "medium" ? "Sumas, restas y multiplicaciones" : 
                 "Todas las operaciones"}
              </p>
            </div>
            
            {bestScore && (
              <div className="flex items-center justify-center gap-2 text-yellow-400">
                <Trophy className="w-4 h-4" />
                <span>Mejor puntuación: {bestScore}</span>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button variant="outline" onClick={onBack} className="flex-1 border-slate-600 text-slate-300">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button onClick={startGame} className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600">
                Comenzar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === "result") {
    const percentage = Math.round((correctCount / TOTAL_QUESTIONS) * 100);
    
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
                <p className="text-slate-400 text-sm">Precisión</p>
                <p className="text-white font-bold text-2xl">{percentage}%</p>
              </div>
            </div>
            
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
              <p className="text-slate-400 text-sm">Respuestas correctas</p>
              <p className="text-green-400 font-bold text-xl">{correctCount}/{TOTAL_QUESTIONS}</p>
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
          <Button variant="ghost" onClick={onBack} className="text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Salir
          </Button>
          <div className="flex items-center gap-3">
            {streak >= 3 && (
              <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/50 animate-pulse">
                🔥 Racha x{streak}
              </Badge>
            )}
            <Badge variant="outline" className="border-green-500/50 text-green-300">
              {questionNumber}/{TOTAL_QUESTIONS}
            </Badge>
          </div>
        </div>
        
        <Progress value={(questionNumber / TOTAL_QUESTIONS) * 100} className="h-2 mb-4" />
        
        <div className="flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-green-400" />
            <span className={`font-mono text-lg ${timeLeft <= 3 ? 'text-red-400' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-bold">{score}</span>
          </div>
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">
        <div className={`text-6xl sm:text-7xl font-black mb-12 transition-all duration-200 ${
          showFeedback === "correct" ? "text-green-400 scale-110" : 
          showFeedback === "wrong" ? "text-red-400 scale-90" : 
          "text-white"
        }`}>
          {question} = ?
        </div>

        {/* Feedback overlay */}
        {showFeedback && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {showFeedback === "correct" ? (
              <CheckCircle className="w-32 h-32 text-green-500/30" />
            ) : (
              <XCircle className="w-32 h-32 text-red-500/30" />
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full max-w-xs">
          <Input
            type="number"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Tu respuesta"
            className="text-3xl text-center h-16 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500"
            autoFocus
            disabled={!!showFeedback}
          />
          <Button 
            type="submit" 
            className="w-full mt-4 h-14 text-lg bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600"
            disabled={!answer || !!showFeedback}
          >
            Enviar
          </Button>
        </form>

        {showFeedback === "wrong" && (
          <p className="mt-4 text-red-400">
            La respuesta correcta era: <span className="font-bold">{correctAnswer}</span>
          </p>
        )}
      </div>
    </div>
  );
}
