import { useLogs } from "@/hooks/use-logs";
import { StatCard } from "@/components/dashboard/stat-card";
import { format, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  AlertTriangle, 
  TrendingUp, 
  DollarSign, 
  Target, 
  MousePointerClick, 
  CalendarCheck, 
  CheckCircle2, 
  Circle,
  AlertCircle
} from "lucide-react";
import { useEffect, useState } from "react";
import { plannerStorage, DayPlan } from "@/lib/planner-storage";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: logs, isLoading } = useLogs();
  const [dayPlan, setDayPlan] = useState<DayPlan>({ tasks: [] });
  const [hasPendingYesterday, setHasPendingYesterday] = useState(false);
  const [consecutiveDays, setConsecutiveDays] = useState(0);
  
  const today = new Date();
  const yesterday = subDays(today, 1);

  useEffect(() => {
    const loadData = () => {
      setDayPlan(plannerStorage.getDayPlan(today));
      setHasPendingYesterday(plannerStorage.hasPendingTasks(yesterday));
      setConsecutiveDays(plannerStorage.getConsecutiveDaysCompleted());
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const toggleTask = (index: number) => {
    plannerStorage.toggleTask(today, index);
  };

  // Helper to check consecutive high performance ROI
  const getConsecutiveWins = (logs: any[]) => {
    let count = 0;
    for (const log of logs) {
      if (Number(log.roi) >= 2) count++;
      else break;
    }
    return count;
  };

  const lastLog = logs?.[0];
  const lastRoi = lastLog ? Number(lastLog.roi) : 0;
  const consecutiveWins = logs ? getConsecutiveWins(logs) : 0;

  let status = { label: "SEM DADOS", color: "text-muted-foreground", bg: "bg-muted/10", border: "border-muted" };
  
  if (logs?.length) {
    if (lastRoi < 1) {
      status = { label: "PAUSAR", color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" };
    } else if (lastRoi < 1.8) {
      status = { label: "AJUSTAR", color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20" };
    } else {
      status = { label: "VALIDADO", color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20" };
    }

    if (consecutiveWins >= 3) {
      status = { label: "PRÉ-ESCALA", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/50" };
    }
  }

  const completedCount = dayPlan.tasks.filter(t => t.completed).length;
  const totalCount = dayPlan.tasks.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (isLoading) return <div className="p-8 text-center animate-pulse">Iniciando Sistema...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            {consecutiveDays >= 5 && (
              <Badge className="bg-green-500/20 text-green-500 border-green-500/20 hover:bg-green-500/20">
                Semana Executada
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground font-mono text-sm">
            {format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
          <p className="text-xs font-mono text-primary mt-1 uppercase">
            Consistência semanal: {consecutiveDays} dias completos
          </p>
        </div>
        
        <div className={`px-6 py-3 rounded-xl border ${status.border} ${status.bg} backdrop-blur-md`}>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-1">Status do Sistema</div>
          <div className={`text-2xl font-black tracking-widest ${status.color} drop-shadow-sm`}>
            {status.label}
          </div>
        </div>
      </header>

      {hasPendingYesterday && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-500 animate-pulse">
          <AlertCircle className="w-5 h-5" />
          <span className="font-bold text-sm uppercase tracking-wider">⚠ Existem tarefas pendentes de ontem</span>
        </div>
      )}

      {/* Today's Focus */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-card rounded-2xl p-6 relative overflow-hidden bg-gradient-to-br from-card to-card/50">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <CalendarCheck className="w-32 h-32" />
          </div>
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-mono text-primary mb-1 uppercase">PROTOCOLO DE HOJE</h2>
              <div className="text-3xl font-bold">{dayPlan.title || "Rotina Padrão"}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono text-muted-foreground uppercase mb-1">Progresso</div>
              <div className="text-xl font-bold">{completedCount}/{totalCount}</div>
            </div>
          </div>

          <Progress value={progressPercent} className="h-2 mb-6" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dayPlan.tasks.map((task, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer group",
                  task.completed 
                    ? "bg-green-500/5 border-green-500/20 text-green-500/80" 
                    : "bg-white/5 border-white/5 text-muted-foreground hover:border-white/20"
                )}
                onClick={() => toggleTask(i)}
              >
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 shrink-0 group-hover:text-primary transition-colors" />
                )}
                <span className={cn(
                  "text-sm font-medium",
                  task.completed && "line-through opacity-50"
                )}>
                  {task.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <StatCard
            label="Último ROI"
            value={lastRoi.toFixed(2) + "x"}
            icon={<TrendingUp className="w-5 h-5" />}
            className={lastRoi >= 2 ? "border-green-500/30" : ""}
            description={consecutiveWins >= 3 ? "🔥 Streak de 3+ Dias!" : "Baseado na última entrada"}
          />

          {hasPendingYesterday && (
            <div className="glass-card rounded-2xl p-5 border-red-500/20">
              <h3 className="text-xs font-mono text-red-500 uppercase mb-3">Pendências de Ontem</h3>
              <div className="space-y-2">
                {plannerStorage.getDayPlan(yesterday).tasks
                  .filter(t => !t.completed)
                  .map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className="w-1 h-1 rounded-full bg-red-500" />
                      {t.text}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Row */}
      <h3 className="text-lg font-semibold mt-8 mb-4">Performance Recente</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Faturamento" 
          value={`R$${lastLog ? Number(lastLog.revenue).toLocaleString() : "0"}`} 
          icon={<DollarSign className="w-4 h-4" />} 
        />
        <StatCard 
          label="Investimento" 
          value={`R$${lastLog ? Number(lastLog.investment).toLocaleString() : "0"}`} 
          icon={<Target className="w-4 h-4" />} 
        />
        <StatCard 
          label="CPA" 
          value={`R$${lastLog ? Number(lastLog.cpa).toFixed(2) : "0.00"}`} 
          icon={<AlertTriangle className="w-4 h-4" />} 
        />
        <StatCard 
          label="CTR" 
          value={`${lastLog ? lastLog.ctr : "0"}%`} 
          icon={<MousePointerClick className="w-4 h-4" />} 
        />
      </div>

      {/* Decision Card */}
      {lastLog && (
        <div className="glass-card rounded-2xl p-6 mt-8 border-l-4 border-l-primary">
          <h3 className="text-sm font-mono text-muted-foreground mb-2">ÚLTIMA DECISÃO</h3>
          <p className="text-lg font-medium">{lastLog.decision}</p>
          {lastLog.nextStep && (
            <div className="mt-4 pt-4 border-t border-white/5 flex gap-2 items-center text-sm text-primary/80">
              <span className="font-bold">PRÓXIMO PASSO:</span>
              {lastLog.nextStep}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
