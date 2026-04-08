"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Trophy, Star, CheckCircle } from "lucide-react";

export default function NeuroTrainingApp() {
  const [count, setCount] = useState(0);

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
            <Badge variant="outline" className="border-purple-500/50 text-purple-300">
              <Trophy className="w-3 h-3 mr-1" />
              {count} sesiones
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 flex-1">
        <section className="mb-12 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Entrena tu Mente
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8">
            Ejercicios diseñados para mejorar funciones cognitivas clave.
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
                    <p className="text-2xl font-bold text-white">0</p>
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
                    <p className="text-2xl font-bold text-white">{count}</p>
                    <p className="text-xs text-slate-400">Ejercicios completados</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Button 
            onClick={() => setCount(c => c + 1)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
          >
            Probar Click
          </Button>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/50 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
          <p>NeuroFit - Entrenamiento Cognitivo</p>
        </div>
      </footer>
    </div>
  );
}
