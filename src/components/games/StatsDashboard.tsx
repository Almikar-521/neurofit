"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  BarChart3, 
  Trophy, 
  Star, 
  Clock, 
  Target,
  Brain,
  Zap,
  Calculator,
  Eye
} from "lucide-react";

interface StatsDashboardProps {
  stats: {
    totalSessions: number;
    totalScore: number;
    gamesPlayed: Record<string, number>;
    bestScores: Record<string, number>;
  };
  onBack: () => void;
}

const gameConfig = {
  memory: { name: "Memoria", icon: Brain, color: "from-purple-500 to-pink-500" },
  attention: { name: "Atención", icon: Target, color: "from-orange-500 to-red-500" },
  speed: { name: "Velocidad", icon: Zap, color: "from-yellow-500 to-orange-500" },
  calculation: { name: "Cálculo", icon: Calculator, color: "from-green-500 to-teal-500" },
  visual: { name: "Visual", icon: Eye, color: "from-cyan-500 to-blue-500" },
};

export function StatsDashboard({ stats, onBack }: StatsDashboardProps) {
  const totalGames = Object.keys(gameConfig).length;
  const playedGames = Object.keys(stats.gamesPlayed).length;
  const completionPercentage = (playedGames / totalGames) * 100;

  const getGameStats = (gameId: string) => {
    return {
      played: stats.gamesPlayed[gameId] || 0,
      bestScore: stats.bestScores[gameId] || 0,
    };
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={onBack} className="text-slate-300 hover:text-white">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-400" />
                <h1 className="text-xl font-bold text-white">Estadísticas</h1>
              </div>
            </div>
            <Badge variant="outline" className="border-purple-500/50 text-purple-300">
              <Trophy className="w-3 h-3 mr-1" />
              {stats.totalSessions} sesiones totales
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Overview Cards */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-white mb-4">Resumen General</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Puntos Totales</p>
                    <p className="text-2xl font-bold text-white">{stats.totalScore.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Sesiones</p>
                    <p className="text-2xl font-bold text-white">{stats.totalSessions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Juegos Probados</p>
                    <p className="text-2xl font-bold text-white">{playedGames}/{totalGames}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Promedio por Sesión</p>
                    <p className="text-2xl font-bold text-white">
                      {stats.totalSessions > 0 
                        ? Math.round(stats.totalScore / stats.totalSessions) 
                        : 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Progress */}
        <section className="mb-10">
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Progreso del Desafío
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Juegos completados hoy</span>
                  <span className="text-white font-medium">{playedGames}/{totalGames}</span>
                </div>
                <Progress value={completionPercentage} className="h-3" />
                {completionPercentage === 100 && (
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <Star className="w-4 h-4" />
                    <span>¡Desafío del día completado!</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Individual Game Stats */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4">Rendimiento por Juego</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(gameConfig).map(([gameId, config]) => {
              const Icon = config.icon;
              const gameStats = getGameStats(gameId);
              
              return (
                <Card key={gameId} className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-white text-base">{config.name}</CardTitle>
                        <p className="text-slate-500 text-xs">
                          {gameStats.played > 0 
                            ? `${gameStats.played} ${gameStats.played === 1 ? 'sesión' : 'sesiones'}`
                            : 'Sin jugar'}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {gameStats.played > 0 ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-sm">Mejor puntuación</span>
                          <Badge variant="outline" className="border-yellow-500/50 text-yellow-300">
                            <Star className="w-3 h-3 mr-1" />
                            {gameStats.bestScore}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-sm">Veces jugado</span>
                          <span className="text-white font-medium">{gameStats.played}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm text-center py-4">
                        ¡Aún no has jugado este ejercicio!
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Tips */}
        <section className="mt-10">
          <Card className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 border-purple-500/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-400" />
                Consejos para Mejorar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Practica regularmente, idealmente 15-20 minutos al día</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Varía entre diferentes tipos de ejercicios para estimular todas las áreas cognitivas</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>El descanso es importante: duerme bien para consolidar lo aprendido</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Intenta superar tus propios récords en lugar de compararte con otros</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/50 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
          <p>Tus estadísticas se guardan localmente en tu dispositivo</p>
        </div>
      </footer>
    </div>
  );
}
