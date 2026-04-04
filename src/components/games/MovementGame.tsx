// MovementGame - Interactive color sequence exercise
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Activity, Star, Trophy, Clock, Settings, Info, ChevronRight, Plus, Minus } from "lucide-react";
import { safeLocalStorage } from "@/lib/safe-storage";
import { playSound } from "@/lib/soundUtils";

interface MovementGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

type ColorCard = 
  | "verde" 
  | "amarillo" 
  | "rojo" 
  | "celeste" 
  | "azulProfundo" 
  | "naranja" 
  | "cafe" 
  | "purpura" 
  | "morado" 
  | "blanco" 
  | "negro";

const colorConfig: Record<ColorCard, { name: string; bg: string; border: string; textDark?: boolean }> = {
  verde: { name: "Verde", bg: "bg-green-500", border: "border-green-400" },
  amarillo: { name: "Amarillo", bg: "bg-yellow-400", border: "border-yellow-300" },
  rojo: { name: "Rojo", bg: "bg-red-500", border: "border-red-400" },
  celeste: { name: "Celeste", bg: "bg-cyan-400", border: "border-cyan-300" },
  azulProfundo: { name: "Azul Profundo", bg: "bg-blue-700", border: "border-blue-500" },
  naranja: { name: "Naranja", bg: "bg-orange-500", border: "border-orange-400" },
  cafe: { name: "Café", bg: "bg-amber-700", border: "border-amber-600" },
  purpura: { name: "Púrpura", bg: "bg-fuchsia-500", border: "border-fuchsia-400" },
  morado: { name: "Morado", bg: "bg-purple-600", border: "border-purple-400" },
  blanco: { name: "Blanco", bg: "bg-white", border: "border-gray-400", textDark: true },
  negro: { name: "Negro", bg: "bg-gray-900", border: "border-gray-600" }
};

const allColors: ColorCard[] = [
  "verde", "amarillo", "rojo", "celeste", "azulProfundo", 
  "naranja", "cafe", "purpura", "morado", "blanco", "negro"
];

const defaultMovements: Record<ColorCard, string> = {
  verde: "Levantar brazo derecho",
  amarillo: "Levantar brazo izquierdo",
  rojo: "Aplaudir",
  celeste: "Tocar la nariz",
  azulProfundo: "Levantar pierna derecha",
  naranja: "Levantar pierna izquierda",
  cafe: "Girar a la derecha",
  purpura: "Girar a la izquierda",
  morado: "Sentarse",
  blanco: "Pararse",
  negro: "Cerrar los ojos"
};

const difficultySettings = {
  easy: { rounds: 5, seconds: 4, name: "Fácil" },
  medium: { rounds: 10, seconds: 3, name: "Medio" },
  hard: { rounds: 15, seconds: 2, name: "Difícil" }
};

export function MovementGame({ onComplete, onBack }: MovementGameProps) {
  const [gameState, setGameState] = useState<"intro" | "config" | "colorSelect" | "playing" | "result">("intro");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [selectedColors, setSelectedColors] = useState<ColorCard[]>(["verde", "amarillo", "rojo"]);
  const [cardCount, setCardCount] = useState(3);
  const [movements, setMovements] = useState<Record<ColorCard, string>>(defaultMovements);
  const [sequence, setSequence] = useState<ColorCard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [showCard, setShowCard] = useState(false);
  const [cardTimer, setCardTimer] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  const isMounted = useRef(true);
  const scoreRef = useRef(0);
  const roundRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    roundRef.current = round;
  }, [round]);

  // Load data from safe storage
  useEffect(() => {
    const loadData = () => {
      try {
        const saved = safeLocalStorage.getItem("movementBestScore");
        if (saved) {
          setBestScore(parseInt(saved));
        }
      } catch {
        // Ignore errors
      }
      
      try {
        const savedMovements = safeLocalStorage.getItem("movementConfig");
        if (savedMovements) {
          setMovements(JSON.parse(savedMovements));
        }
      } catch {
        // Ignore errors
      }
      
      try {
        const savedColors = safeLocalStorage.getItem("movementSelectedColors");
        if (savedColors) {
          const colors = JSON.parse(savedColors);
          if (Array.isArray(colors) && colors.length >= 2) {
            setSelectedColors(colors);
          }
        }
      } catch {
        // Ignore errors
      }
      
      try {
        const savedCardCount = safeLocalStorage.getItem("movementCardCount");
        if (savedCardCount) {
          const count = parseInt(savedCardCount);
          if (count >= 2 && count <= 10) {
            setCardCount(count);
          }
        }
      } catch {
        // Ignore errors
      }
      
      setLoaded(true);
    };
    
    requestAnimationFrame(loadData);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const getIntervalSeconds = useCallback(() => {
    return difficultySettings[difficulty].seconds;
  }, [difficulty]);

  const getTotalRounds = useCallback(() => {
    return difficultySettings[difficulty].rounds;
  }, [difficulty]);

  const generateSequence = useCallback(() => {
    const newSequence: ColorCard[] = [];
    for (let i = 0; i < cardCount; i++) {
      const randomIndex = Math.floor(Math.random() * selectedColors.length);
      newSequence.push(selectedColors[randomIndex]);
    }
    return newSequence;
  }, [cardCount, selectedColors]);

  const endGame = useCallback(() => {
    if (!isMounted.current) return;

    const finalScore = scoreRef.current;

    setGameState("result");

    setBestScore((prevBest) => {
      if (!prevBest || finalScore > prevBest) {
        try {
          safeLocalStorage.setItem("movementBestScore", finalScore.toString());
        } catch {
          // Ignore errors
        }
        return finalScore;
      }
      return prevBest;
    });

    const timeoutId = setTimeout(() => {
      if (isMounted.current) {
        onComplete(finalScore);
      }
    }, 2500);
    
    return () => clearTimeout(timeoutId);
  }, [onComplete]);

  const startNewRound = useCallback(() => {
    if (!isMounted.current) return;
    
    const newSequence = generateSequence();
    setSequence(newSequence);
    setCurrentCardIndex(0);
    setRound((r) => r + 1);
    setShowCard(true);
    setCardTimer(getIntervalSeconds());
    
    // Play transition sound for first card
    playSound("transition");
  }, [generateSequence, getIntervalSeconds]);

  const startGame = useCallback(() => {
    setGameState("playing");
    setRound(0);
    roundRef.current = 0;
    setScore(0);
    scoreRef.current = 0;
    startNewRound();
  }, [startNewRound]);

  useEffect(() => {
    if (gameState !== "playing" || !showCard) return;

    const interval = setInterval(() => {
      if (!isMounted.current) return;
      setCardTimer((t) => {
        if (t <= 1) {
          setShowCard(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, showCard]);

  useEffect(() => {
    if (gameState !== "playing" || showCard) return;

    const timeout = setTimeout(() => {
      if (!isMounted.current) return;

      if (currentCardIndex < sequence.length - 1) {
        setCurrentCardIndex((i) => i + 1);
        setShowCard(true);
        setCardTimer(getIntervalSeconds());
        // Play transition sound for next card
        playSound("transition");
      } else {
        setScore((s) => {
          const newScore = s + (100 * cardCount);
          scoreRef.current = newScore;
          return newScore;
        });

        const currentRound = roundRef.current;
        const totalRounds = getTotalRounds();
        
        if (currentRound >= totalRounds) {
          playSound("complete");
          endGame();
        } else {
          setTimeout(() => {
            if (isMounted.current) {
              startNewRound();
              playSound("success");
            }
          }, 1500);
        }
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [gameState, showCard, currentCardIndex, sequence, endGame, startNewRound, getIntervalSeconds, cardCount, getTotalRounds]);

  const handleMovementChange = (color: ColorCard, value: string) => {
    setMovements((prev) => ({
      ...prev,
      [color]: value
    }));
  };

  const toggleColor = (color: ColorCard) => {
    setSelectedColors((prev) => {
      if (prev.includes(color)) {
        if (prev.length <= 2) return prev;
        return prev.filter((c) => c !== color);
      } else {
        return [...prev, color];
      }
    });
  };

  const saveConfig = () => {
    try {
      safeLocalStorage.setItem("movementConfig", JSON.stringify(movements));
      safeLocalStorage.setItem("movementSelectedColors", JSON.stringify(selectedColors));
      safeLocalStorage.setItem("movementCardCount", cardCount.toString());
    } catch {
      // Ignore errors
    }
    setGameState("intro");
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  const totalRounds = getTotalRounds();

  if (gameState === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center mx-auto mb-4">
              <Activity className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Secuencia de Colores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600/50">
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-400 font-medium text-sm">Leyenda para el Psicólogo</span>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                {selectedColors.map((color) => (
                  <div key={color} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded ${colorConfig[color].bg} ${color === "blanco" ? "border border-gray-300" : ""}`}></div>
                    <span className="text-white text-sm">{movements[color]}</span>
                  </div>
                ))}
              </div>
              <p className="text-slate-500 text-xs mt-3 italic">
                * Indique al paciente qué movimiento debe realizar para cada color antes de comenzar
              </p>
            </div>

            <p className="text-slate-400 text-center">
              Se mostrarán tarjetas de colores en secuencia. El paciente debe realizar
              el movimiento correspondiente a cada color.
            </p>

            <div className="bg-slate-700/30 rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Colores seleccionados:</span>
                <span className="text-white">{selectedColors.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Tarjetas por ronda:</span>
                <span className="text-white">{cardCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Rondas:</span>
                <span className="text-white">{difficultySettings[difficulty].rounds}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Tiempo por tarjeta:</span>
                <span className="text-white">{difficultySettings[difficulty].seconds} segundos</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-slate-300 text-sm font-medium">Selecciona dificultad:</p>
              <div className="grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <Button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={difficulty === d
                      ? "bg-green-500 hover:bg-green-600 text-white font-semibold"
                      : "bg-slate-700 hover:bg-slate-600 text-white border border-slate-500"
                    }
                  >
                    {difficultySettings[d].name}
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

            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                <Button
                  onClick={() => setGameState("colorSelect")}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border border-slate-500"
                >
                  Colores
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
                <Button
                  onClick={() => setGameState("config")}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border border-slate-500"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configurar
                </Button>
              </div>
              <Button onClick={startGame} className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold">
                Comenzar
              </Button>
            </div>

            <Button onClick={onBack} className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al menú
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === "colorSelect") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Seleccionar Colores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center text-sm">
              Selecciona los colores que aparecerán en el ejercicio (mínimo 2)
            </p>

            <div className="grid grid-cols-3 gap-3">
              {allColors.map((color) => {
                const isSelected = selectedColors.includes(color);
                const isBlanco = color === "blanco";
                const isNegro = color === "negro";
                
                return (
                  <button
                    key={color}
                    onClick={() => toggleColor(color)}
                    className={`p-3 rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? `${colorConfig[color].bg} ${colorConfig[color].border} ${colorConfig[color].textDark ? "text-gray-900 font-semibold shadow-lg" : "text-white font-medium shadow-lg scale-105"}`
                        : isNegro 
                          ? "bg-gray-800 border-gray-600 text-white hover:bg-gray-700"
                          : isBlanco
                            ? "bg-gray-200 border-gray-300 text-gray-800 hover:bg-gray-100"
                            : "bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-sm">{colorConfig[color].name}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-700">
              <span className="text-slate-300 text-sm font-medium">
                Tarjetas por ronda: {cardCount}
              </span>
              <div className="flex items-center justify-center gap-4">
                <Button
                  size="icon"
                  onClick={() => setCardCount(Math.max(2, cardCount - 1))}
                  disabled={cardCount <= 2}
                  className="border-slate-500 text-white bg-slate-700 hover:bg-slate-600"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="text-white text-2xl font-bold w-12 text-center">{cardCount}</span>
                <Button
                  size="icon"
                  onClick={() => setCardCount(Math.min(selectedColors.length * 2, 10, cardCount + 1))}
                  disabled={cardCount >= Math.min(selectedColors.length * 2, 10)}
                  className="border-slate-500 text-white bg-slate-700 hover:bg-slate-600"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-slate-500 text-center">
                Cantidad de tarjetas que aparecerán en cada ronda (2-{Math.min(selectedColors.length * 2, 10)})
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setGameState("intro")}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border border-slate-500"
              >
                Cancelar
              </Button>
              <Button
                onClick={saveConfig}
                className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold"
              >
                Guardar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === "config") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Configurar Movimientos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center text-sm">
              Asigna el movimiento que el paciente debe realizar para cada color
            </p>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
              {selectedColors.map((color) => (
                <div key={color} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${colorConfig[color].bg} flex items-center justify-center ${color === "blanco" ? "border border-gray-300" : ""}`}>
                      <span className={`font-bold text-xs ${colorConfig[color].textDark ? "text-gray-800" : "text-white"}`}>{colorConfig[color].name}</span>
                    </div>
                    <span className="text-white font-medium">Tarjeta {colorConfig[color].name}</span>
                  </div>
                  <Input
                    value={movements[color]}
                    onChange={(e) => handleMovementChange(color, e.target.value)}
                    placeholder={`Movimiento para ${colorConfig[color].name}`}
                    className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setGameState("intro")}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border border-slate-500"
              >
                Cancelar
              </Button>
              <Button
                onClick={saveConfig}
                className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold"
              >
                Guardar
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
            <CardTitle className="text-2xl text-white">¡Completado!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-slate-700/50 rounded-lg p-4 text-center">
              <p className="text-slate-400 text-sm">Puntuación Total</p>
              <p className="text-white font-bold text-3xl">{score}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Rondas</p>
                <p className="text-green-400 font-bold text-xl">{totalRounds}/{totalRounds}</p>
              </div>
              <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 text-center">
                <p className="text-slate-400 text-sm">Tarjetas/Ronda</p>
                <p className="text-cyan-400 font-bold text-xl">{cardCount}</p>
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

  const currentColor = sequence[currentCardIndex];

  return (
    <div className="min-h-screen flex flex-col p-4">
      <div className="max-w-lg mx-auto w-full mb-6">
        <div className="flex items-center justify-between mb-4">
          <Button onClick={onBack} className="bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Salir
          </Button>
          <Badge variant="outline" className="border-green-500/50 text-green-300">
            Ronda {round}/{totalRounds}
          </Badge>
        </div>

        <Progress value={(round / totalRounds) * 100} className="h-2 mb-4" />

        <div className="flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-green-400" />
            <span className="text-white font-mono text-lg">{cardTimer}s</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-bold">{score}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {showCard && currentColor ? (
          <div className="text-center">
            <div
              className={`w-64 h-64 sm:w-80 sm:h-80 rounded-3xl ${colorConfig[currentColor].bg}
                border-4 ${colorConfig[currentColor].border} shadow-2xl flex items-center justify-center mb-6
                transition-all duration-300 transform hover:scale-105 ${currentColor === "blanco" ? "border-gray-300" : ""}`}
            >
            </div>

            <div className="w-64 sm:w-80 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${colorConfig[currentColor].bg} transition-all duration-1000`}
                style={{ width: `${(cardTimer / getIntervalSeconds()) * 100}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-32 h-32 rounded-2xl bg-slate-700/50 border-2 border-slate-600 border-dashed flex items-center justify-center mb-4 mx-auto">
              <span className="text-slate-500 text-4xl">?</span>
            </div>
            <p className="text-slate-400 text-lg">
              {currentCardIndex < sequence.length - 1 ? "Siguiente tarjeta..." : "Ronda completada"}
            </p>
          </div>
        )}

        <div className="mt-8 flex items-center gap-2 flex-wrap justify-center max-w-xs">
          {sequence.map((color, index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-full transition-all ${
                index < currentCardIndex
                  ? `${colorConfig[color].bg} opacity-50`
                  : index === currentCardIndex && showCard
                    ? `${colorConfig[color].bg} ring-2 ring-white ring-offset-2 ring-offset-slate-900`
                    : "bg-slate-600"
              }`}
            ></div>
          ))}
        </div>

        <div className="mt-8 bg-slate-800/50 rounded-lg p-3 max-w-md w-full">
          <p className="text-slate-500 text-xs text-center mb-2">Referencia de movimientos:</p>
          <div className="flex justify-center gap-3 flex-wrap">
            {selectedColors.map((color) => (
              <div key={color} className="flex items-center gap-1">
                <div className={`w-3 h-3 rounded ${colorConfig[color].bg} ${color === "blanco" ? "border border-gray-300" : ""}`}></div>
                <span className="text-slate-400 text-xs">{movements[color].split(" ").slice(0, 2).join(" ")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
