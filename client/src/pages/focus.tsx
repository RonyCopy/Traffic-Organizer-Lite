import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, CheckCircle2, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { weeklyTasks } from "@/lib/tasks";
import { useActiveOffer } from "@/hooks/useActiveOffer";
import { Package } from "lucide-react";
import { useLocation } from "wouter";

const FOCUS_DURATION = 4 * 60 * 60; // 4 hours in seconds

export default function FocusMode() {
  const activeOffer = useActiveOffer();
  const [, setLocation] = useLocation();
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION);
  const [isActive, setIsActive] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const today = new Date();
  const dayName = format(today, "EEEE") as keyof typeof weeklyTasks;
  const currentTask = weeklyTasks[dayName];

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setSessionCompleted(true);
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, timeLeft]);

  if (!activeOffer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Package className="w-16 h-16 text-muted-foreground opacity-20" />
        <h2 className="text-xl font-semibold">Nenhuma oferta ativa</h2>
        <p className="text-muted-foreground">Selecione uma oferta para iniciar o modo foco</p>
        <Button onClick={() => setLocation("/offers")}>Ir para Gerenciador</Button>
      </div>
    );
  }

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(FOCUS_DURATION);
    setSessionCompleted(false);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((FOCUS_DURATION - timeLeft) / FOCUS_DURATION) * 100;

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
      {/* Background ambient glow */}
      <div className={cn(
        "fixed inset-0 bg-gradient-to-t from-primary/5 to-transparent transition-opacity duration-1000 pointer-events-none",
        isActive ? "opacity-100" : "opacity-0"
      )} />

      <div className="z-10 text-center space-y-12 w-full max-w-2xl">
        
        {/* Quotes */}
        <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-700">
          <h2 className="text-2xl md:text-3xl font-mono font-bold text-muted-foreground/50 tracking-widest uppercase">
            Volume &gt; Perfeição
          </h2>
          <h2 className="text-2xl md:text-3xl font-mono font-bold text-primary/80 tracking-widest uppercase">
            Executar &gt; Pensar
          </h2>
        </div>

        {/* Timer Display */}
        <div className="relative py-12 group">
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-50 group-hover:scale-75 transition-transform duration-1000 opacity-50" />
          <div className={cn(
            "relative text-7xl md:text-9xl font-black font-mono tracking-tighter tabular-nums transition-colors duration-300",
            isActive ? "text-foreground text-glow" : "text-muted-foreground"
          )}>
            {formatTime(timeLeft)}
          </div>
          
          {/* Progress Bar */}
          <div className="w-full h-1 bg-border mt-8 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-1000 ease-linear" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
          {!sessionCompleted ? (
            <>
              <Button
                onClick={toggleTimer}
                size="lg"
                className={cn(
                  "h-16 px-10 text-xl font-bold rounded-2xl transition-all duration-300",
                  isActive 
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-white/5" 
                    : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 shadow-lg shadow-primary/20"
                )}
              >
                {isActive ? (
                  <><Pause className="mr-2 w-6 h-6" /> PAUSAR</>
                ) : (
                  <><Play className="mr-2 w-6 h-6 fill-current" /> INICIAR FOCO</>
                )}
              </Button>

              <Button
                onClick={resetTimer}
                variant="outline"
                size="lg"
                className="h-16 w-16 rounded-2xl border-white/5 bg-transparent hover:bg-white/5"
              >
                <RotateCcw className="w-6 h-6 text-muted-foreground" />
              </Button>
            </>
          ) : (
            <div className="text-center space-y-4 animate-in zoom-in duration-300">
              <div className="flex flex-col items-center gap-2 text-primary">
                <CheckCircle2 className="w-16 h-16" />
                <span className="text-2xl font-bold">SESSÃO FINALIZADA</span>
              </div>
              <Button onClick={resetTimer} variant="ghost">Iniciar Nova Sessão</Button>
            </div>
          )}
        </div>

        {/* Task List */}
        {currentTask && (
          <div className="mt-12 p-6 rounded-xl border border-white/5 bg-black/20 text-left max-w-md mx-auto space-y-4">
            <h3 className="text-xs font-mono text-muted-foreground uppercase flex items-center gap-2">
              <CheckSquare className="w-4 h-4" /> META DA SESSÃO: {currentTask.title}
            </h3>
            <div className="space-y-2">
              {currentTask.subtasks.map((sub, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span className="text-muted-foreground">{sub}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
