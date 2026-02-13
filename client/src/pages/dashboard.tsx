import { useLogs } from "@/hooks/use-logs";
import { StatCard } from "@/components/dashboard/stat-card";
import { format } from "date-fns";
import { AlertTriangle, TrendingUp, DollarSign, Target, MousePointerClick, CalendarCheck, CheckCircle2 } from "lucide-react";
import { weeklyTasks } from "@/lib/tasks";

export default function Dashboard() {
  const { data: logs, isLoading } = useLogs();
  
  const today = new Date();
  const dayName = format(today, "EEEE") as keyof typeof weeklyTasks;
  const currentTask = weeklyTasks[dayName];

  // Helper to check consecutive high performance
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

  if (isLoading) return <div className="p-8 text-center animate-pulse">Iniciando Sistema...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground font-mono mt-1 text-sm">
            {format(today, "EEEE, d 'de' MMMM 'de' yyyy")}
          </p>
        </div>
        
        <div className={`px-6 py-3 rounded-xl border ${status.border} ${status.bg} backdrop-blur-md`}>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-1">Status do Sistema</div>
          <div className={`text-2xl font-black tracking-widest ${status.color} drop-shadow-sm`}>
            {status.label}
          </div>
        </div>
      </header>

      {/* Today's Focus */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-card rounded-2xl p-6 relative overflow-hidden bg-gradient-to-br from-card to-card/50">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <CalendarCheck className="w-32 h-32" />
          </div>
          <h2 className="text-sm font-mono text-primary mb-2">PROTOCOLO DE HOJE</h2>
          <div className="text-4xl font-bold mb-4">{currentTask?.title || "Descanso"}</div>
          <div className="space-y-2">
            {currentTask?.subtasks.map((sub, i) => (
              <div key={i} className="flex items-center gap-2 text-muted-foreground text-sm">
                <CheckCircle2 className="w-4 h-4 text-primary/40" />
                {sub}
              </div>
            ))}
          </div>
        </div>

        <StatCard
          label="Último ROI"
          value={lastRoi.toFixed(2) + "x"}
          icon={<TrendingUp className="w-5 h-5" />}
          className={lastRoi >= 2 ? "border-green-500/30" : ""}
          description={consecutiveWins >= 3 ? "🔥 Streak de 3+ Dias!" : "Baseado na última entrada"}
        />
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
