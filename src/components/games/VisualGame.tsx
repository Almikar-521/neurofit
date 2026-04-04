"use client";
import { safeLocalStorage } from "@/lib/safe-storage";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Eye, Star, Trophy, Clock, CheckCircle, XCircle } from "lucide-react";
import { playSound } from "@/lib/soundUtils";

interface VisualGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

const TOTAL_ROUNDS = 12;
const GRID_SIZE = 6;

type PatternType = "findDifferent" | "countShape" | "findPattern";

export function VisualGame({ onComplete, onBack }: VisualGameProps) {
  const [gameState, setGameState] = useState<"intro" | "playing" | "result">("intro");
  const [round, setRound] = useState(0);
  const [patternType, setPatternType] = useState<PatternType>("findDifferent");
  const [grid, setGrid] = useState<string[]>([]);
  const [targetShape, setTargetShape] = useState("");
  const [targetCount, setTargetCount] = useState(0);
  const [correctAnswer, setCorrectAnswer] = useState<number | string>("");
  const [userAnswer, setUserAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showFeedback, setShowFeedback] = useState<"correct" | "wrong" | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const saved = safeLocalStorage.getItem("visualBestScore");
      return saved ? parseInt(saved) : null;
    }
    return null;
  });
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");

  const shapes = ["●", "■", "▲", "◆", "★", "○", "□", "△", "◇", "☆"];
  const colors = ["text-red-400", "text-blue-400", "text-green-400", "text-yellow-400", "text-purple-400"];

  const generateRound = useCallback(() => {
    const types: PatternType[] = difficulty === "easy" 
      ? ["findDifferent"] 
      : difficulty === "medium" 
        ? ["findDifferent", "countShape"] 
        : ["findDifferent", "countShape", "findPattern"];
    
    const newPatternType = types[Math.floor(Math.random() * types.length)];
    setPatternType(newPatternType);
    
    const gridSize = difficulty === "easy" ? 4 : difficulty === "medium" ? 6 : 9;
    
    switch (newPatternType) {
      case "findDifferent": {
        const mainShape = shapes[Math.floor(Math.random() * shapes.length)];
        const differentShape = shapes.filter(s => s !== mainShape)[Math.floor(Math.random() * (shapes.length - 1))];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        const differentIndex = Math.floor(Math.random() * gridSize);
        const newGrid = Array(gridSize).fill(mainShape);
        newGrid[differentIndex] = differentShape;
        
        setGrid(newGrid.map((shape, i) => `${shape}-${i === differentIndex ? colors[(colors.indexOf(color) + 1) % colors.length] : color}`));
        setCorrectAnswer(differentIndex);
        setTargetShape(differentShape);
        break;
      }
      case "countShape": {
        const target = shapes[Math.floor(Math.random() * shapes.length)];
        const count = Math.floor(Math.random() * Math.floor(gridSize / 2)) + 1;
        
        const newGrid: string[] = [];
        for (let i = 0; i < gridSize; i++) {
          if (i < count) {
            newGrid.push(target);
          } else {
            const otherShape = shapes.filter(s => s !== target)[Math.floor(Math.random() * (shapes.length - 1))];
            newGrid.push(otherShape);
          }
        }
        
        // Shuffle
        for (let i = newGrid.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [newGrid[i], newGrid[j]] = [newGrid[j], newGrid[i]];
        }
        
        setGrid(newGrid.map(shape => `${shape}-${colors[Math.floor(Math.random() * colors.length)]}`));
        setTargetShape(target);
        setTargetCount(count);
        setCorrectAnswer(count);
        break;
      }
      case "findPattern": {
        // Create a pattern sequence and find which one doesn't fit
        const pattern = [shapes[0], shapes[1], shapes[0], shapes[1]];
        const oddOne = shapes[2];
        const oddIndex = Math.floor(Math.random() * gridSize);
        
        const newGrid: string[] = [];
        let patternIdx = 0;
        for (let i = 0; i < gridSize; i++) {
          if (i === oddIndex) {
            newGrid.push(oddOne);
          } else {
            newGrid.push(pattern[patternIdx % pattern.length]);
            patternIdx++;
          }
        }
        
        setGrid(newGrid.map(shape => `${shape}-text-white`));
        setCorrectAnswer(oddIndex);
        setTargetShape(oddOne);
        break;
      }
    }
    
    setUserAnswer("");
    setTimeLeft(difficulty === "easy" ? 10 : difficulty === "medium" ? 8 : 6);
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
  }, [gameState, round]);

  const handleTimeout = () => {
    playSound("error");
    setShowFeedback("wrong");
    setTimeout(() => {
      nextRound();
    }, 1500);
  };

  const nextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      endGame();
    } else {
      setRound((r) => r + 1);
      setShowFeedback(null);
      generateRound();
    }
  };

  const handleGridClick = (index: number) => {
    if (showFeedback || (patternType !== "findDifferent" && patternType !== "findPattern")) return;
    
    if (index === correctAnswer) {
      const timeBonus = timeLeft * 10;
      const difficultyBonus = difficulty === "easy" ? 50 : difficulty === "medium" ? 100 : 150;
      setScore((s) => s + timeBonus + difficultyBonus);
      setCorrectCount((c) => c + 1);
      playSound("success");
      setShowFeedback("correct");
    } else {
      playSound("error");
      setShowFeedback("wrong");
    }
    
    setTimeout(() => {
      nextRound();
    }, 1000);
  };

  const handleCountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer || showFeedback) return;
    
    const answer = parseInt(userAnswer);
    if (answer === correctAnswer) {
      const timeBonus = timeLeft * 10;
      const difficultyBonus = difficulty === "easy" ? 50 : difficulty === "medium" ? 100 : 150;
      setScore((s) => s + timeBonus + difficultyBonus);
      setCorrectCount((c) => c + 1);
      playSound("success");
      setShowFeedback("correct");
    } else {
      playSound("error");
      setShowFeedback("wrong");
    }
    
    setTimeout(() => {
      nextRound();
    }, 1000);
  };

  const startGame = () => {
    setGameState("playing");
    setRound(1);
    setScore(0);
    setCorrectCount(0);
    setShowFeedback(null);
    generateRound();
  };

  const endGame = () => {
    playSound("complete");
    setGameState("result");
    if (!bestScore || score > bestScore) {
      safeLocalStorage.setItem("visualBestScore", score.toString());
      setBestScore(score);
    }
    setTimeout(() => onComplete(score), 2500);
  };

  const getInstruction = () => {
    switch (patternType) {
      case "findDifferent":
        return "Encuentra la figura diferente";
      case "countShape":
        return `¿Cuántos ${targetShape} hay?`;
      case "findPattern":
        return "Encuentra la figura que rompe el patrón";
    }
  };

  if (gameState === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
              <Eye className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Procesamiento Visual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center">
              Encuentra patrones, cuenta figuras y detecta diferencias visuales. 
              Ejercita tu percepción y atención al detalle.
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
                      ? "bg-cyan-500 hover:bg-cyan-600" 
                      : "border-slate-600 text-slate-300"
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
              <Button variant="outline" onClick={onBack} className="flex-1 border-slate-600 text-slate-300">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button onClick={startGame} className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600">
                Comenzar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === "result") {
    const percentage = Math.round((correctCount / TOTAL_ROUNDS) * 100);
    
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
            
            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 text-center">
              <p className="text-slate-400 text-sm">Respuestas correctas</p>
              <p className="text-cyan-400 font-bold text-xl">{correctCount}/{TOTAL_ROUNDS}</p>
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

  const gridSize = difficulty === "easy" ? 2 : difficulty === "medium" ? 3 : 3;
  const gridCols = `grid-cols-${gridSize}`;

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Header */}
      <div className="max-w-lg mx-auto w-full mb-6">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={onBack} className="text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Salir
          </Button>
          <Badge variant="outline" className="border-cyan-500/50 text-cyan-300">
            {round}/{TOTAL_ROUNDS}
          </Badge>
        </div>
        
        <Progress value={(round / TOTAL_ROUNDS) * 100} className="h-2 mb-4" />
        
        <div className="flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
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

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">
        {/* Instruction */}
        <div className="text-center mb-8">
          <p className="text-xl text-white font-medium">{getInstruction()}</p>
          {patternType === "countShape" && (
            <p className="text-4xl mt-4">{targetShape}</p>
          )}
        </div>

        {/* Feedback overlay */}
        {showFeedback && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            {showFeedback === "correct" ? (
              <CheckCircle className="w-32 h-32 text-green-500/50" />
            ) : (
              <XCircle className="w-32 h-32 text-red-500/50" />
            )}
          </div>
        )}

        {/* Grid */}
        {(patternType === "findDifferent" || patternType === "findPattern") && (
          <div className={`grid ${gridCols} gap-3`}>
            {grid.map((cell, index) => {
              const [shape, color] = cell.split("-");
              return (
                <button
                  key={index}
                  onClick={() => handleGridClick(index)}
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl text-3xl sm:text-4xl flex items-center justify-center transition-all ${
                    showFeedback 
                      ? index === correctAnswer 
                        ? "bg-green-500/30 border-2 border-green-500" 
                        : "bg-slate-700/50"
                      : "bg-slate-700/50 hover:bg-slate-600/50 hover:scale-105"
                  } border border-slate-600`}
                  disabled={!!showFeedback}
                >
                  <span className={color || "text-white"}>{shape}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Count input */}
        {patternType === "countShape" && (
          <>
            <div className={`grid ${gridCols} gap-3 mb-8`}>
              {grid.map((cell, index) => {
                const [shape, color] = cell.split("-");
                return (
                  <div
                    key={index}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl text-2xl sm:text-3xl flex items-center justify-center bg-slate-700/50 border border-slate-600"
                  >
                    <span className={color || "text-white"}>{shape}</span>
                  </div>
                );
              })}
            </div>
            
            <form onSubmit={handleCountSubmit} className="w-full max-w-xs">
              <input
                type="number"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Cantidad"
                className="w-full text-3xl text-center h-16 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                autoFocus
                disabled={!!showFeedback}
              />
              <Button 
                type="submit" 
                className="w-full mt-4 h-14 text-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                disabled={!userAnswer || !!showFeedback}
              >
                Enviar
              </Button>
            </form>
          </>
        )}

        {showFeedback === "wrong" && patternType !== "countShape" && (
          <p className="mt-6 text-red-400 text-center">
            La respuesta correcta estaba en otra posición
          </p>
        )}
      </div>
    </div>
  );
}
