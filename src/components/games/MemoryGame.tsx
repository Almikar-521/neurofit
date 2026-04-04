"use client";
import { safeLocalStorage } from "@/lib/safe-storage";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, RotateCcw, Brain, Clock, Star, Trophy } from "lucide-react";
import { playSound } from "@/lib/soundUtils";

interface MemoryGameProps {
  onComplete: (score: number) => void;
  onBack: () => void;
}

const emojis = ["🧠", "💜", "⚡", "🌟", "🎯", "🔥", "💎", "🌈"];

type CardType = {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
};

export function MemoryGame({ onComplete, onBack }: MemoryGameProps) {
  const [cards, setCards] = useState<CardType[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [time, setTime] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const saved = safeLocalStorage.getItem("memoryBestTime");
      return saved ? parseInt(saved) : null;
    }
    return null;
  });
  
  const gameEndedRef = useRef(false);
  const movesRef = useRef(0);
  const timeRef = useRef(0);

  useEffect(() => {
    movesRef.current = moves;
  }, [moves]);

  useEffect(() => {
    timeRef.current = time;
  }, [time]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameStarted && !gameComplete) {
      interval = setInterval(() => {
        setTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStarted, gameComplete]);

  const endGame = useCallback(() => {
    if (gameEndedRef.current) return;
    gameEndedRef.current = true;
    
    setGameComplete(true);
    playSound("complete");
    
    const finalTime = timeRef.current;
    const finalMoves = movesRef.current;
    
    setBestTime((prevBest) => {
      if (!prevBest || finalTime < prevBest) {
        safeLocalStorage.setItem("memoryBestTime", finalTime.toString());
        return finalTime;
      }
      return prevBest;
    });
    
    // Calculate score based on moves and time
    const baseScore = 1000;
    const movesPenalty = Math.max(0, (finalMoves - 8) * 10);
    const timePenalty = finalTime * 2;
    const score = Math.max(100, baseScore - movesPenalty - timePenalty);
    
    setTimeout(() => onComplete(score), 1500);
  }, [onComplete]);

  const initGame = () => {
    const shuffled = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffled);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setTime(0);
    setGameStarted(true);
    setGameComplete(false);
    gameEndedRef.current = false;
  };

  const handleCardClick = (id: number) => {
    if (!gameStarted || gameComplete) return;
    if (flippedCards.length === 2) return;
    if (cards[id].isFlipped || cards[id].isMatched) return;

    playSound("flip");

    const newCards = [...cards];
    newCards[id].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].emoji === cards[second].emoji) {
        setTimeout(() => {
          playSound("match");
          setCards((prevCards) => {
            const matchedCards = [...prevCards];
            matchedCards[first].isMatched = true;
            matchedCards[second].isMatched = true;
            
            // Check if game is complete
            const newMatches = matchedCards.filter(c => c.isMatched).length / 2;
            if (newMatches === emojis.length) {
              endGame();
            }
            
            return matchedCards;
          });
          setMatches((m) => m + 1);
          setFlippedCards([]);
        }, 300);
      } else {
        setTimeout(() => {
          playSound("error");
          const resetCards = [...cards];
          resetCards[first].isFlipped = false;
          resetCards[second].isFlipped = false;
          setCards(resetCards);
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-slate-800/80 border-slate-700/50 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Juego de Memoria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-400 text-center">
              Encuentra todos los pares de cartas. Cuanto menos movimientos y tiempo, mayor puntuación.
            </p>
            {bestTime && (
              <div className="flex items-center justify-center gap-2 text-yellow-400">
                <Trophy className="w-4 h-4" />
                <span>Mejor tiempo: {formatTime(bestTime)}</span>
              </div>
            )}
            <div className="flex gap-3">
              <Button variant="outline" onClick={onBack} className="flex-1 border-slate-600 text-slate-300">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button onClick={initGame} className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                Comenzar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <div className="max-w-lg mx-auto mb-6">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={onBack} className="text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Salir
          </Button>
          <Button variant="outline" onClick={initGame} className="border-slate-600 text-slate-300">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reiniciar
          </Button>
        </div>
        
        <div className="flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <span className="text-white font-mono text-lg">{formatTime(time)}</span>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-purple-500/50 text-purple-300">
              Movimientos: {moves}
            </Badge>
            <Badge variant="outline" className="border-green-500/50 text-green-300">
              Pares: {matches}/{emojis.length}
            </Badge>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="max-w-lg mx-auto">
        <div className="grid grid-cols-4 gap-3">
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`aspect-square rounded-xl text-4xl flex items-center justify-center transition-all duration-300 transform ${
                card.isMatched
                  ? "bg-green-500/20 border-2 border-green-500/50 scale-95"
                  : card.isFlipped
                  ? "bg-slate-700 border-2 border-purple-500/50 rotate-0"
                  : "bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 border-2 border-transparent hover:border-purple-400/50"
              }`}
              disabled={card.isMatched}
            >
              {card.isFlipped || card.isMatched ? (
                <span className={card.isMatched ? "opacity-70" : ""}>{card.emoji}</span>
              ) : (
                <span className="text-white/50">?</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Game Complete Modal */}
      {gameComplete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="bg-slate-800/90 border-slate-700/50 max-w-sm w-full mx-4">
            <CardHeader className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-white">¡Completado!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-700/50 rounded-lg p-3">
                  <p className="text-slate-400 text-sm">Tiempo</p>
                  <p className="text-white font-bold text-lg">{formatTime(time)}</p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-3">
                  <p className="text-slate-400 text-sm">Movimientos</p>
                  <p className="text-white font-bold text-lg">{moves}</p>
                </div>
              </div>
              {(!bestTime || time < bestTime) && (
                <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/50">
                  <Star className="w-3 h-3 mr-1" /> ¡Nuevo récord!
                </Badge>
              )}
              <p className="text-slate-400">Volviendo al menú...</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
