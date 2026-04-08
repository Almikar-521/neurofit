"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Brain, 
  Target, 
  Zap, 
  Calculator, 
  Eye, 
  BarChart3, 
  Trophy,
  Star,
  ChevronRight,
  CheckCircle,
  Activity,
  HandMetal,
  Footprints,
  RotateCcw,
  X,
  Timer,
  Repeat,
  Play
} from "lucide-react";
import { MemoryGame } from "@/components/games/MemoryGame";
import { AttentionGame } from "@/components/games/AttentionGame";
import { SpeedGame } from "@/components/games/SpeedGame";
import { CalculationGame } from "@/components/games/CalculationGame";
import { VisualGame } from "@/components/games/VisualGame";
import { MovementGame } from "@/components/games/MovementGame";
import { MovementSequenceGame } from "@/components/games/MovementSequenceGame";
import { StatsDashboard } from "@/components/games/StatsDashboard";
import { safeLocalStorage } from "@/lib/safe-storage";

const games = [
  {
    id: "memory",
    name: "Memoria",
    description: "Encuentra los pares de cartas",
    icon: Brain,
    color: "from-purple-500 to-pink-500",
    benefits: ["Memoria a corto plazo", "Reconocimiento visual", "Concentración"]
  },
  {
    id: "attention",
    name: "Atención",
    description: "Test de Stroop - Identifica el color",
    icon: Target,
    color: "from-orange-500 to-red-500",
    benefits: ["Control inhibitorio", "Flexibilidad cognitiva", "Atención selectiva"]
  },
  {
    id: "speed",
    name: "Velocidad",
    description: "Reacciona lo más rápido posible",
    icon: Zap,
    color: "from-yellow-500 to-orange-500",
    benefits: ["Tiempo de reacción", "Procesamiento motor", "Alerta"]
  },
  {
    id: "calculation",
    name: "Cálculo",
    description: "Resuelve operaciones matemáticas",
    icon: Calculator,
    color: "from-green-500 to-teal-500",
    benefits: ["Cálculo mental", "Razonamiento lógico", "Memoria de trabajo"]
  },
  {
    id: "visual",
    name: "Visual",
    description: "Encuentra patrones y diferencias",
    icon: Eye,
    color: "from-cyan-500 to-blue-500",
    benefits: ["Percepción visual", "Reconocimiento de patrones", "Atención al detalle"]
  }
];

// Physical exercises configuration
const physicalExercises = [
  {
    id: "hands",
    name: "Movimiento de Manos",
    icon: HandMetal,
    color: "from-green-500 to-emerald-500",
    tags: ["Coordinación", "Destreza"],
    description: "Ejercicios de coordinación y destreza manual",
    instructions: [
      "Extienda los dedos de ambas manos lo más que pueda",
      "Cierre los puños con fuerza durante 5 segundos",
      "Repita el movimiento de apertura y cierre 10 veces",
      "Haga círculos con las muñecas en ambas direcciones",
      "Toque cada dedo con el pulgar en secuencia"
    ],
    duration: "5-10 minutos",
    repetitions: "10-15 repeticiones"
  },
  {
    id: "rotations",
    name: "Rotaciones",
    icon: RotateCcw,
    color: "from-cyan-500 to-blue-500",
    tags: ["Movilidad", "Flexibilidad"],
    description: "Movimientos circulares para articulaciones",
    instructions: [
      "Gire la cabeza suavemente en círculos, 5 veces cada dirección",
      "Haga círculos con los hombros hacia adelante y hacia atrás",
      "Rote los brazos extendidos en círculos amplios",
      "Gire las muñecas y tobillos en ambas direcciones",
      "Mantenga cada movimiento lento y controlado"
    ],
    duration: "5-8 minutos",
    repetitions: "8-10 repeticiones por articulación"
  },
  {
    id: "stretching",
    name: "Estiramientos",
    icon: Activity,
    color: "from-orange-500 to-amber-500",
    tags: ["Relajación", "Tensión"],
    description: "Ejercicios de elongación muscular",
    instructions: [
      "Estire los brazos por encima de la cabeza entrelazando los dedos",
      "Incline el torso hacia cada lado manteniendo 10 segundos",
      "Toque los dedos de los pies (o lo más cerca posible)",
      "Estire el cuello suavemente hacia cada hombro",
      "Respire profundamente mientras mantiene cada estiramiento"
    ],
    duration: "8-12 minutos",
    repetitions: "3-5 repeticiones, mantener 15-30 seg"
  },
  {
    id: "walking",
    name: "Caminata",
    icon: Footprints,
    color: "from-purple-500 to-fuchsia-500",
    tags: ["Equilibrio", "Marcha"],
    description: "Ejercicios de marcha y equilibrio",
    instructions: [
      "Camine en línea recta, poniendo un pie delante del otro",
      "Dé pasos hacia adelante y hacia atrás",
      "Camine de lado, primero a la derecha luego a la izquierda",
      "Practique caminar en puntas de pies",
      "Mantenga el equilibrio sobre un pie durante 10 segundos"
    ],
    duration: "10-15 minutos",
    repetitions: "2-3 series de cada ejercicio"
  }
];

// Valores por defecto para las estadísticas
const defaultStats = {
  totalSessions: 0,
  totalScore: 0,
  gamesPlayed: {} as Record<string, number>,
  bestScores: {} as Record<string, number>
};

export default function NeuroTrainingApp() {
  const [currentView, setCurrentView] = useState<"home" | "game" | "stats">("home");
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<typeof physicalExercises[0] | null>(null);
  const [stats, setStats] = useState(defaultStats);
  const [loaded, setLoaded] = useState(false);

  // Cargar estadísticas usando useEffect (solo en cliente)
  useEffect(() => {
    // Usar setTimeout para asegurar que se ejecuta en el cliente
    const timer = setTimeout(() => {
      try {
        const savedStats = safeLocalStorage.getItem("neuroStats");
        if (savedStats) {
          const parsed = JSON.parse(savedStats);
          setStats({
            totalSessions: parsed.totalSessions || 0,
            totalScore: parsed.totalScore || 0,
            gamesPlayed: parsed.gamesPlayed || {},
            bestScores: parsed.bestScores || {}
          });
        }
      } catch {
        // Ignorar errores
      }
      setLoaded(true);
    }, 0);
    
    return () => clearTimeout(timer);
  }, []);

  const saveStats = (newStats: typeof stats) => {
    setStats(newStats);
    safeLocalStorage.setItem("neuroStats", JSON.stringify(newStats));
  };

  const handleGameComplete = (gameId: string, score: number) => {
    const newStats = {
      ...stats,
      totalSessions: stats.totalSessions + 1,
      totalScore: stats.totalScore + score,
      gamesPlayed: {
        ...stats.gamesPlayed,
        [gameId]: (stats.gamesPlayed[gameId] || 0) + 1
      },
      bestScores: {
        ...stats.bestScores,
        [gameId]: Math.max(stats.bestScores[gameId] || 0, score)
      }
    };
    saveStats(newStats);
    // Regresar al menú principal
    setCurrentView("home");
    setSelectedGame(null);
  };

  const startGame = (gameId: string) => {
    setSelectedGame(gameId);
    setCurrentView("game");
  };

  const goHome = () => {
    setCurrentView("home");
    setSelectedGame(null);
  };

  const renderGame = () => {
    switch (selectedGame) {
      case "memory":
        return <MemoryGame onComplete={(score) => handleGameComplete("memory", score)} onBack={goHome} />;
      case "attention":
        return <AttentionGame onComplete={(score) => handleGameComplete("attention", score)} onBack={goHome} />;
      case "speed":
        return <SpeedGame onComplete={(score) => handleGameComplete("speed", score)} onBack={goHome} />;
      case "calculation":
        return <CalculationGame onComplete={(score) => handleGameComplete("calculation", score)} onBack={goHome} />;
      case "visual":
        return <VisualGame onComplete={(score) => handleGameComplete("visual", score)} onBack={goHome} />;
      case "movement":
        return <MovementGame onComplete={(score) => handleGameComplete("movement", score)} onBack={goHome} />;
      case "movementSequence":
        return <MovementSequenceGame onComplete={(score) => handleGameComplete("movementSequence", score)} onBack={goHome} />;
      default:
        return null;
    }
  };

  // Mostrar pantalla de carga mientras se cargan los datos
  if (!loaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  if (currentView === "game" && selectedGame) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {renderGame()}
      </div>
    );
  }

  if (currentView === "stats") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <StatsDashboard stats={stats} onBack={goHome} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">NeuroFit</h1>
                <p className="text-xs text-slate-400">Entrenamiento Cognitivo</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600"
                onClick={() => setCurrentView("stats")}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Estadísticas
              </Button>
              <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                <Trophy className="w-3 h-3 mr-1" />
                {stats.totalSessions} sesiones
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 flex-1">
        {/* Welcome Section */}
        <section className="mb-12 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Entrena tu Mente
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8">
            Ejercicios diseñados para mejorar funciones cognitivas clave: memoria, atención, 
            velocidad de procesamiento, cálculo y percepción visual.
          </p>
          
          {/* Quick Stats */}
          <div className="flex justify-center gap-6 mb-8">
            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="pt-4 pb-4 px-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Star className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-2xl font-bold text-white">{stats.totalScore}</p>
                    <p className="text-xs text-slate-400">Puntos totales</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="pt-4 pb-4 px-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-2xl font-bold text-white">{stats.totalSessions}</p>
                    <p className="text-xs text-slate-400">Ejercicios completados</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Games Grid */}
        <section>
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            Ejercicios Virtuales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => {
              const Icon = game.icon;
              return (
                <Card 
                  key={game.id}
                  className="bg-slate-800/50 border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 cursor-pointer group"
                  onClick={() => startGame(game.id)}
                >
                  <CardHeader>
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <CardTitle className="text-white flex items-center justify-between">
                      {game.name}
                      {stats.bestScores[game.id] && (
                        <Badge variant="secondary" className="bg-slate-700 text-slate-300">
                          Mejor: {stats.bestScores[game.id]}
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      {game.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Beneficios:</p>
                      <div className="flex flex-wrap gap-1">
                        {game.benefits.map((benefit, i) => (
                          <Badge key={i} variant="outline" className="border-slate-600/50 text-slate-400 text-xs">
                            {benefit}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button className="w-full mt-4 bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-white">
                      Comenzar
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Movement Exercises */}
        <section className="mt-12">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-400" />
            Ejercicios de Movimiento
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Physical Exercises */}
            {physicalExercises.map((exercise) => {
              const Icon = exercise.icon;
              return (
                <Card key={exercise.id} className="bg-slate-800/50 border-slate-700/50 hover:border-teal-500/50 transition-all duration-300 group">
                  <CardHeader className="text-center">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${exercise.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-white text-lg">{exercise.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-slate-400 text-sm mb-4">{exercise.description}</p>
                    <div className="flex flex-wrap gap-1 justify-center mb-3">
                      {exercise.tags.map((tag, i) => (
                        <Badge key={i} variant="outline" className="border-teal-500/50 text-teal-300 text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <Button 
                      onClick={() => setSelectedExercise(exercise)}
                      className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Comenzar
                    </Button>
                  </CardContent>
                </Card>
              );
            })}

            {/* Interactive Movement Game - Sequence of Colors */}
            <Card 
              className="bg-slate-800/50 border-slate-700/50 hover:border-teal-500/50 transition-all duration-300 cursor-pointer group"
              onClick={() => startGame("movement")}
            >
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-white text-lg">Secuencia de Colores</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-slate-400 text-sm mb-4">Tarjetas de colores con movimientos asignados</p>
                <div className="flex flex-wrap gap-1 justify-center mb-3">
                  <Badge variant="outline" className="border-green-500/50 text-green-300 text-xs">Verde</Badge>
                  <Badge variant="outline" className="border-yellow-500/50 text-yellow-300 text-xs">Amarillo</Badge>
                  <Badge variant="outline" className="border-red-500/50 text-red-300 text-xs">Rojo</Badge>
                </div>
                <Button className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white">
                  <Play className="w-4 h-4 mr-2" />
                  Comenzar
                </Button>
              </CardContent>
            </Card>

            {/* Movement Sequence Game - For Athletes */}
            <Card 
              className="bg-slate-800/50 border-slate-700/50 hover:border-orange-500/50 transition-all duration-300 cursor-pointer group"
              onClick={() => startGame("movementSequence")}
            >
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform text-3xl">
                  🥊
                </div>
                <CardTitle className="text-white text-lg">Secuencia de Movimientos</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-slate-400 text-sm mb-4">Para atletas de artes marciales y deportes de combate</p>
                <div className="flex flex-wrap gap-1 justify-center mb-3">
                  <Badge className="bg-red-500/20 text-red-300 border border-red-500/50 text-xs">🥊 Boxeo</Badge>
                  <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/50 text-xs">🥋 Karate</Badge>
                  <Badge className="bg-orange-500/20 text-orange-300 border border-orange-500/50 text-xs">🤼 MMA</Badge>
                </div>
                <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white">
                  <Play className="w-4 h-4 mr-2" />
                  Comenzar
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Daily Challenge */}
        <section className="mt-12">
          <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-500/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Desafío del Día
              </CardTitle>
              <CardDescription className="text-purple-200/70">
                Completa todos los ejercicios para ganar puntos extra
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Progress 
                  value={(Object.keys(stats.gamesPlayed).length / games.length) * 100} 
                  className="flex-1"
                />
                <span className="text-purple-200 text-sm font-medium">
                  {Object.keys(stats.gamesPlayed).length}/{games.length} completados
                </span>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/50 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
          <p>NeuroFit - Entrenamiento Cognitivo</p>
          <p className="mt-1">Ejercicios diseñados para potenciar funciones neurológicas</p>
        </div>
      </footer>

      {/* Exercise Instructions Dialog */}
      <Dialog open={!!selectedExercise} onOpenChange={() => setSelectedExercise(null)}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white text-xl flex items-center gap-3">
              {selectedExercise && (
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${selectedExercise.color} flex items-center justify-center`}>
                  <selectedExercise.icon className="w-5 h-5 text-white" />
                </div>
              )}
              {selectedExercise?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {selectedExercise?.description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            {/* Duration and Reps */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-700/50 rounded-lg p-3 flex items-center gap-3">
                <Timer className="w-5 h-5 text-teal-400" />
                <div>
                  <p className="text-xs text-slate-400">Duración</p>
                  <p className="text-white font-medium">{selectedExercise?.duration}</p>
                </div>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-3 flex items-center gap-3">
                <Repeat className="w-5 h-5 text-teal-400" />
                <div>
                  <p className="text-xs text-slate-400">Repeticiones</p>
                  <p className="text-white font-medium text-sm">{selectedExercise?.repetitions}</p>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-slate-700/30 rounded-lg p-4">
              <p className="text-sm font-medium text-slate-300 mb-3">Instrucciones:</p>
              <ol className="space-y-2">
                {selectedExercise?.instructions.map((instruction, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-400">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center text-xs font-medium">
                      {i + 1}
                    </span>
                    {instruction}
                  </li>
                ))}
              </ol>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button 
                onClick={() => setSelectedExercise(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600"
              >
                <X className="w-4 h-4 mr-2" />
                Cerrar
              </Button>
              <Button 
                onClick={() => {
                  setSelectedExercise(null);
                  // Increment session count for physical exercises
                  const newStats = {
                    ...stats,
                    totalSessions: stats.totalSessions + 1
                  };
                  saveStats(newStats);
                }}
                className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Completado
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
