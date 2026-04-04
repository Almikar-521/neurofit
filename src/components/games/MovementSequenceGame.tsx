"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Trophy, Star, Clock, ChevronRight, Check, X } from "lucide-react";
import { safeLocalStorage } from "@/lib/safe-storage";
import { playSound } from "@/lib/soundUtils";

interface MovementSequenceGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

// Discipline definitions with movements and emojis
type DisciplineId = "boxing" | "karate" | "taekwondo" | "mma" | "crossfit" | "general";

interface Movement {
  emoji: string;
  name: string;
  description: string;
}

interface Discipline {
  id: DisciplineId;
  name: string;
  icon: string;
  color: string;
  bgGradient: string;
  movements: Movement[];
}

const disciplines: Discipline[] = [
  {
    id: "general",
    name: "Entrenamiento General",
    icon: "🎯",
    color: "from-slate-500 to-slate-600",
    bgGradient: "bg-gradient-to-br from-slate-500 to-slate-600",
    movements: [
      { emoji: "⚔️", name: "Ataque", description: "Movimiento ofensivo básico" },
      { emoji: "🛡️", name: "Defensa", description: "Protección contra ataques" },
      { emoji: "↩️", name: "Contra Ataque", description: "Respuesta después de defender" },
      { emoji: "⬆️", name: "Paso Adelante", description: "Avanzar hacia el oponente" },
      { emoji: "⬇️", name: "Paso Atrás", description: "Retroceder del oponente" },
      { emoji: "⬅️", name: "Paso Izquierda", description: "Moverse a la izquierda" },
      { emoji: "➡️", name: "Paso Derecha", description: "Moverse a la derecha" },
      { emoji: "🦘", name: "Salto", description: "Saltar para esquivar o atacar" },
    ]
  },
  {
    id: "boxing",
    name: "Boxeo",
    icon: "🥊",
    color: "from-red-500 to-rose-600",
    bgGradient: "bg-gradient-to-br from-red-500 to-rose-600",
    movements: [
      { emoji: "👊", name: "Jab", description: "Puño directo con la mano adelantada" },
      { emoji: "🥊", name: "Gancho", description: "Golpe circular al lado de la cabeza" },
      { emoji: "💨", name: "Uppercut", description: "Golpe ascendente al mentón" },
      { emoji: "🛡️", name: "Bloqueo", description: "Cubrirse con los guantes" },
      { emoji: "⬇️", name: "Esquiva", description: "Agacharse evitando el golpe" },
      { emoji: "🔄", name: "Cambio de Guardia", description: "Cambiar la posición de guardia" },
      { emoji: "💪", name: "Cross", description: "Puño directo con la mano atrasada" },
      { emoji: "💥", name: "Body Shot", description: "Golpe al cuerpo" },
      { emoji: "⚡", name: "Combo", description: "Combinación rápida de golpes" },
    ]
  },
  {
    id: "karate",
    name: "Karate",
    icon: "🥋",
    color: "from-white to-gray-300",
    bgGradient: "bg-gradient-to-br from-gray-100 to-gray-300",
    movements: [
      { emoji: "👊", name: "Oi-zuki", description: "Puño directo avanzando" },
      { emoji: "✋", name: "Jodan-uke", description: "Bloqueo alto" },
      { emoji: "🦶", name: "Mae-geri", description: "Patada frontal" },
      { emoji: "🦵", name: "Yoko-geri", description: "Patada lateral" },
      { emoji: "🛡️", name: "Gedan-barai", description: "Barrido bajo" },
      { emoji: "💨", name: "Empi-uchi", description: "Golpe de codo" },
      { emoji: "🔄", name: "Cambio de Guardia", description: "Cambiar la posición de guardia" },
      { emoji: "↩️", name: "Ushiro-geri", description: "Patada hacia atrás" },
      { emoji: "⬇️", name: "Shiko-dachi", description: "Postura baja" },
    ]
  },
  {
    id: "taekwondo",
    name: "Taekwondo",
    icon: "🦶",
    color: "from-blue-500 to-cyan-500",
    bgGradient: "bg-gradient-to-br from-blue-500 to-cyan-500",
    movements: [
      { emoji: "🦶", name: "Ap-chagi", description: "Patada frontal" },
      { emoji: "🦵", name: "Dollyo-chagi", description: "Patada circular" },
      { emoji: "🔄", name: "Cambio de Guardia", description: "Cambiar la posición de guardia" },
      { emoji: "⬆️", name: "Twimyo-chagi", description: "Patada saltando" },
      { emoji: "💨", name: "Naeryeo-chagi", description: "Patada descendente" },
      { emoji: "🛡️", name: "Makki", description: "Bloqueo defensivo" },
      { emoji: "👊", name: "Jireugi", description: "Puño directo" },
      { emoji: "↩️", name: "Dwi-chagi", description: "Patada trasera" },
      { emoji: "⚡", name: "Bal-daegi", description: "Barrido con el pie" },
    ]
  },
  {
    id: "mma",
    name: "MMA",
    icon: "🤼",
    color: "from-orange-500 to-amber-500",
    bgGradient: "bg-gradient-to-br from-orange-500 to-amber-500",
    movements: [
      { emoji: "👊", name: "Strike", description: "Golpe de puño" },
      { emoji: "🦶", name: "Kick", description: "Patada" },
      { emoji: "🤸", name: "Takedown", description: "Derribo al suelo" },
      { emoji: "🛡️", name: "Sprawl", description: "Defensa de derribo" },
      { emoji: "🙌", name: "Clinch", description: "Agarre de pie" },
      { emoji: "🦵", name: "Knee", description: "Rodillazo" },
      { emoji: "💪", name: "Elbow", description: "Codazo" },
      { emoji: "🔄", name: "Cambio de Guardia", description: "Cambiar la posición de guardia" },
      { emoji: "🦁", name: "Submission", description: "Técnica de sumisión" },
    ]
  },
  {
    id: "crossfit",
    name: "CrossFit",
    icon: "🏋️",
    color: "from-green-500 to-emerald-500",
    bgGradient: "bg-gradient-to-br from-green-500 to-emerald-500",
    movements: [
      { emoji: "⬆️", name: "Box Jump", description: "Salto a caja" },
      { emoji: "⬇️", name: "Squat", description: "Sentadilla" },
      { emoji: "💪", name: "Push-up", description: "Flexión de brazos" },
      { emoji: "🦘", name: "Burpee", description: "Burpee completo" },
      { emoji: "🔀", name: "Transición", description: "Cambio rápido de ejercicio" },
      { emoji: "🏃", name: "Sprint", description: "Sprint corto" },
      { emoji: "🤸", name: "Kettlebell Swing", description: "Balanceo de pesa rusa" },
      { emoji: "⚡", name: "Thruster", description: "Sentadilla con press" },
      { emoji: "🏋️", name: "Deadlift", description: "Peso muerto" },
    ]
  }
];

const difficultySettings = {
  easy: { rounds: 3, sequenceLength: 3, showTime: 4, name: "Fácil" },
  medium: { rounds: 5, sequenceLength: 5, showTime: 3, name: "Medio" },
  hard: { rounds: 8, sequenceLength: 7, showTime: 2, name: "Difícil" }
};

export function MovementSequenceGame({ onComplete, onBack }: MovementSequenceGameProps) {
  const [gameState, setGameState] = useState<"intro" | "disciplineSelect" | "playing" | "showingSequence" | "practice" | "result">("intro");
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [sequence, setSequence] = useState<Movement[]>([]);
  const [currentMovementIndex, setCurrentMovementIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showTimer, setShowTimer] = useState(0);
  const [bestScore, setBestScore] = useState<Record<DisciplineId, number>>({} as Record<DisciplineId, number>);
  const [loaded, setLoaded] = useState(false);

  const scoreRef = useRef(0);
  const roundRef = useRef(0);
  const isMounted = useRef(true);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    roundRef.current = round;
  }, [round]);

  // Load saved data
  useEffect(() => {
    const loadData = () => {
      try {
        const saved = safeLocalStorage.getItem("movementSequenceBestScores");
        if (saved) {
          setBestScore(JSON.parse(saved));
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

  const getSettings = useCallback(() => {
    return difficultySettings[difficulty];
  }, [difficulty]);

  const generateSequence = useCallback(() => {
    if (!selectedDiscipline) return [];
    const settings = getSettings();
    const newSequence: Movement[] = [];
    const movements = selectedDiscipline.movements;
    
    for (let i = 0; i < settings.sequenceLength; i++) {
      const randomIndex = Math.floor(Math.random() * movements.length);
      newSequence.push(movements[randomIndex]);
    }
    return newSequence;
  }, [selectedDiscipline, getSettings]);

  const showSequence = useCallback(() => {
    const newSequence = generateSequence();
    setSequence(newSequence);
    setCurrentMovementIndex(0);
    setGameState("showingSequence");
    setShowTimer(getSettings().showTime);
    // Play transition sound for first movement
    playSound("transition");
  }, [generateSequence, getSettings]);

  const startRound = useCallback(() => {
    setRound((r) => r + 1);
    showSequence();
  }, [showSequence]);

  const startGame = useCallback(() => {
    if (!selectedDiscipline) return;
    setGameState("playing");
    setRound(0);
    roundRef.current = 0;
    setScore(0);
    scoreRef.current = 0;
    setCorrectCount(0);
    startRound();
  }, [selectedDiscipline, startRound]);

  // Timer for showing each movement
  useEffect(() => {
    if (gameState !== "showingSequence") return;

    const timer = setInterval(() => {
      if (!isMounted.current) return;
      
      setShowTimer((t) => {
        if (t <= 1) {
          // Move to next movement or start practice
          if (currentMovementIndex < sequence.length - 1) {
            setCurrentMovementIndex((i) => i + 1);
            // Play transition sound for next movement
            playSound("transition");
            return getSettings().showTime;
          } else {
            // End of sequence, start practice
            setGameState("practice");
            return 0;
          }
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, currentMovementIndex, sequence.length, getSettings]);

  const handleMovementCorrect = () => {
    const timeBonus = showTimer * 10;
    setScore((s) => s + 100 + timeBonus);
    scoreRef.current += 100 + timeBonus;
    setCorrectCount((c) => c + 1);
    playSound("success");
    nextMovement();
  };

  const handleMovementWrong = () => {
    playSound("error");
    nextMovement();
  };

  const endGame = useCallback(() => {
    if (!selectedDiscipline || !isMounted.current) return;

    setGameState("result");
    const finalScore = scoreRef.current;
    
    playSound("complete");

    setBestScore((prev) => {
      const newBest = {
        ...prev,
        [selectedDiscipline.id]: Math.max(prev[selectedDiscipline.id] || 0, finalScore)
      };
      try {
        safeLocalStorage.setItem("movementSequenceBestScores", JSON.stringify(newBest));
      } catch {
        // Ignore errors
      }
      return newBest;
    });

    setTimeout(() => {
      if (isMounted.current) {
        onComplete(finalScore);
      }
    }, 2500);
  }, [selectedDiscipline, onComplete]);

  const endRound = useCallback(() => {
    const settings = getSettings();
    const currentRound = roundRef.current;
    
    if (currentRound >= settings.rounds) {
      endGame();
    } else {
      // Short pause between rounds
      setTimeout(() => {
        if (isMounted.current) {
          startRound();
        }
      }, 1500);
    }
  }, [getSettings, startRound, endGame]);

  const nextMovement = () => {
    if (currentMovementIndex < sequence.length - 1) {
      setCurrentMovementIndex((i) => i + 1);
    } else {
      // End of this round's practice
      endRound();
    }
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  const settings = getSettings();

  // Intro screen
  if (gameState === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mx-auto mb-4 text-4xl">
              🥊
            </div>
            <CardTitle className="text-2xl text-white">Secuencia de Movimientos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center">
              Memoriza y ejecuta secuencias de movimientos de diferentes disciplinas deportivas.
              Ideal para atletas de artes marciales y deportes de combate.
            </p>

            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-slate-300 text-sm font-medium mb-3">Disciplinas disponibles:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {disciplines.map((d) => (
                  <Badge key={d.id} className={`${d.bgGradient} text-white`}>
                    {d.icon} {d.name}
                  </Badge>
                ))}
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
                      ? "bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                      : "bg-slate-700 hover:bg-slate-600 text-white border border-slate-500"
                    }
                  >
                    {difficultySettings[d].name}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-slate-500 text-center">
                {settings.rounds} rondas • {settings.sequenceLength} movimientos • {settings.showTime}s por movimiento
              </p>
            </div>

            <div className="flex gap-3">
              <Button onClick={onBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button 
                onClick={() => setGameState("disciplineSelect")}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              >
                Continuar
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Discipline selection screen
  if (gameState === "disciplineSelect") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-lg w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-white">Selecciona tu Disciplina</CardTitle>
            <p className="text-slate-400 text-sm">Elige el estilo que quieres practicar</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {disciplines.map((discipline) => {
              const best = bestScore[discipline.id];
              return (
                <button
                  key={discipline.id}
                  onClick={() => {
                    setSelectedDiscipline(discipline);
                    startGame();
                  }}
                  className={`w-full p-4 rounded-xl ${discipline.bgGradient} text-white hover:scale-[1.02] transition-all duration-200 group relative overflow-hidden`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">{discipline.icon}</span>
                    <div className="flex-1 text-left">
                      <p className="font-bold text-lg">{discipline.name}</p>
                      <p className="text-white/80 text-sm">{discipline.movements.length} movimientos disponibles</p>
                    </div>
                    {best && (
                      <div className="flex items-center gap-1 text-yellow-300">
                        <Trophy className="w-4 h-4" />
                        <span className="font-bold">{best}</span>
                      </div>
                    )}
                    <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}

            <Button 
              onClick={() => setGameState("intro")}
              className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600 mt-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Showing sequence screen
  if (gameState === "showingSequence" && selectedDiscipline) {
    const currentMovement = sequence[currentMovementIndex];
    
    return (
      <div className="min-h-screen flex flex-col p-4">
        {/* Header */}
        <div className="max-w-lg mx-auto w-full mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button onClick={onBack} className="bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Salir
            </Button>
            <div className="flex items-center gap-3">
              <Badge className={`${selectedDiscipline.bgGradient} text-white`}>
                {selectedDiscipline.icon} {selectedDiscipline.name}
              </Badge>
              <Badge variant="outline" className="border-orange-500/50 text-orange-300">
                Ronda {round}/{settings.rounds}
              </Badge>
            </div>
          </div>
          <Progress value={(round / settings.rounds) * 100} className="h-2" />
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-center mb-8">
            <p className="text-slate-400 text-lg mb-2">Memoriza la secuencia</p>
            <div className="flex items-center justify-center gap-2 mb-4">
              {sequence.map((m, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                    i < currentMovementIndex
                      ? "bg-slate-600 text-slate-400"
                      : i === currentMovementIndex
                        ? `${selectedDiscipline.bgGradient} text-white scale-125 ring-2 ring-white ring-offset-2 ring-offset-slate-900`
                        : "bg-slate-700 text-slate-500"
                  }`}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Current movement */}
          {currentMovement && (
            <div className="text-center">
              <div className="w-48 h-48 rounded-3xl bg-slate-700/50 border-2 border-slate-600 flex items-center justify-center mb-6 mx-auto">
                <span className="text-8xl">{currentMovement.emoji}</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">{currentMovement.name}</h2>
              <p className="text-slate-400">{currentMovement.description}</p>
              
              {/* Timer */}
              <div className="mt-6 flex items-center justify-center gap-2">
                <Clock className="w-5 h-5 text-orange-400" />
                <span className="text-orange-400 font-mono text-xl">{showTimer}s</span>
              </div>
            </div>
          )}

          {/* Sequence preview */}
          <div className="mt-8 flex items-center gap-2 flex-wrap justify-center max-w-md">
            {sequence.map((m, i) => (
              <div
                key={i}
                className={`text-3xl transition-all ${
                  i < currentMovementIndex
                    ? "opacity-30 scale-90"
                    : i === currentMovementIndex
                      ? "scale-110"
                      : "opacity-60"
                }`}
              >
                {m.emoji}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Practice screen (trainer marks correct/incorrect)
  if (gameState === "practice" && selectedDiscipline) {
    const currentMovement = sequence[currentMovementIndex];
    
    return (
      <div className="min-h-screen flex flex-col p-4">
        {/* Header */}
        <div className="max-w-lg mx-auto w-full mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button onClick={onBack} className="bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Salir
            </Button>
            <div className="flex items-center gap-3">
              <Badge className={`${selectedDiscipline.bgGradient} text-white`}>
                {selectedDiscipline.icon} {selectedDiscipline.name}
              </Badge>
              <Badge variant="outline" className="border-orange-500/50 text-orange-300">
                Ronda {round}/{settings.rounds}
              </Badge>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-center mb-4">
            <p className="text-slate-400 text-lg mb-2">Ejecuta el movimiento</p>
            <div className="flex items-center justify-center gap-2">
              {sequence.map((m, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                    i < currentMovementIndex
                      ? "bg-green-500/50 text-green-300"
                      : i === currentMovementIndex
                        ? `${selectedDiscipline.bgGradient} text-white scale-125 ring-2 ring-white ring-offset-2 ring-offset-slate-900`
                        : "bg-slate-700 text-slate-500"
                  }`}
                >
                  {i < currentMovementIndex ? "✓" : i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Current movement */}
          {currentMovement && (
            <div className="text-center">
              <div className={`w-48 h-48 rounded-3xl ${selectedDiscipline.bgGradient} border-4 border-white/30 flex items-center justify-center mb-6 mx-auto shadow-2xl`}>
                <span className="text-8xl">{currentMovement.emoji}</span>
              </div>
              <h2 className="text-4xl font-bold text-white mb-2">{currentMovement.name}</h2>
              <p className="text-slate-400 text-lg">{currentMovement.description}</p>
            </div>
          )}

          {/* Trainer buttons */}
          <div className="mt-8 bg-slate-800/50 rounded-xl p-4 max-w-md w-full">
            <p className="text-slate-500 text-sm text-center mb-4">El entrenador marca el resultado:</p>
            <div className="flex gap-4">
              <Button
                onClick={handleMovementWrong}
                className="flex-1 h-16 bg-red-500/20 hover:bg-red-500/30 text-red-400 border-2 border-red-500/50 text-lg"
              >
                <X className="w-6 h-6 mr-2" />
                Incorrecto
              </Button>
              <Button
                onClick={handleMovementCorrect}
                className="flex-1 h-16 bg-green-500/20 hover:bg-green-500/30 text-green-400 border-2 border-green-500/50 text-lg"
              >
                <Check className="w-6 h-6 mr-2" />
                Correcto
              </Button>
            </div>
          </div>

          {/* Score */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              <span className="text-white font-bold text-xl">{score}</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-400" />
              <span className="text-green-400">{correctCount}/{settings.sequenceLength}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Result screen
  if (gameState === "result" && selectedDiscipline) {
    const totalMovements = settings.rounds * settings.sequenceLength;
    const percentage = Math.round((correctCount / totalMovements) * 100);
    
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className={`w-20 h-20 rounded-2xl ${selectedDiscipline.bgGradient} flex items-center justify-center mx-auto mb-4 text-4xl`}>
              {selectedDiscipline.icon}
            </div>
            <CardTitle className="text-2xl text-white">¡Entrenamiento Completado!</CardTitle>
            <p className="text-slate-400">{selectedDiscipline.name}</p>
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

            <div className={`${selectedDiscipline.bgGradient} bg-opacity-20 border rounded-lg p-4 text-center`}>
              <p className="text-slate-400 text-sm">Movimientos correctos</p>
              <p className="text-white font-bold text-xl">{correctCount}/{totalMovements}</p>
            </div>

            {(!bestScore[selectedDiscipline.id] || score > bestScore[selectedDiscipline.id]) && (
              <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/50 w-full justify-center py-2">
                <Star className="w-4 h-4 mr-2" /> ¡Nuevo récord en {selectedDiscipline.name}!
              </Badge>
            )}

            <p className="text-slate-400 text-center">Volviendo al menú...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
