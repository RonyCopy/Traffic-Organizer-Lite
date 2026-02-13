import { useLogs } from "@/hooks/use-logs";
import { StatCard } from "@/components/dashboard/stat-card";
import { format } from "date-fns";
import { AlertTriangle, TrendingUp, DollarSign, Target, MousePointerClick, CalendarCheck } from "lucide-react";

const FIXED_TASKS = {
  1: { task: "Copy Base", label: "Monday" },
  2: { task: "Produção VSL", label: "Tuesday" },
  3: { task: "Funil Técnico", label: "Wednesday" },
  4: { task: "10 Criativos", label: "Thursday" },
  5: { task: "Publicação", label: "Friday" },
  6: { task: "Review & Plan", label: "Saturday" },
  0: { task: "Rest / Strategy", label: "Sunday" },
} as const;

export default function Dashboard() {
  const { data: logs, isLoading } = useLogs();
  
  const today = new Date();
  const dayOfWeek = today.getDay() as keyof typeof FIXED_TASKS;
  const currentTask = FIXED_TASKS[dayOfWeek];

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

  let status = { label: "NO DATA", color: "text-muted-foreground", bg: "bg-muted/10", border: "border-muted" };
  
  if (logs?.length) {
    if (lastRoi < 1) {
      status = { label: "PAUSE", color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" };
    } else if (lastRoi < 1.8) {
      status = { label: "ADJUST", color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20" };
    } else {
      status = { label: "VALIDATED", color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20" };
    }

    if (consecutiveWins >= 3) {
      status = { label: "SCALE MODE", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/50" };
    }
  }

  if (isLoading) return <div className="p-8 text-center animate-pulse">Initializing System...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground font-mono mt-1 text-sm">
            {format(today, "EEEE, MMMM do, yyyy")}
          </p>
        </div>
        
        <div className={`px-6 py-3 rounded-xl border ${status.border} ${status.bg} backdrop-blur-md`}>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-1">System Status</div>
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
          <h2 className="text-sm font-mono text-primary mb-2">TODAY'S PROTOCOL</h2>
          <div className="text-4xl font-bold mb-4">{currentTask.task}</div>
          <p className="text-muted-foreground max-w-lg">
            Execute the daily fixed task without hesitation. Consistency is the only metric that matters today.
          </p>
        </div>

        <StatCard
          label="Last ROI"
          value={lastRoi.toFixed(2) + "x"}
          icon={<TrendingUp className="w-5 h-5" />}
          className={lastRoi >= 2 ? "border-green-500/30" : ""}
          description={consecutiveWins >= 3 ? "🔥 3+ Day Streak!" : "Based on last entry"}
        />
      </div>

      {/* Quick Stats Row */}
      <h3 className="text-lg font-semibold mt-8 mb-4">Recent Performance</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Revenue" 
          value={`$${lastLog ? Number(lastLog.revenue).toLocaleString() : "0"}`} 
          icon={<DollarSign className="w-4 h-4" />} 
        />
        <StatCard 
          label="Spend" 
          value={`$${lastLog ? Number(lastLog.investment).toLocaleString() : "0"}`} 
          icon={<Target className="w-4 h-4" />} 
        />
        <StatCard 
          label="CPA" 
          value={`$${lastLog ? Number(lastLog.cpa).toFixed(2) : "0.00"}`} 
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
          <h3 className="text-sm font-mono text-muted-foreground mb-2">LATEST DECISION</h3>
          <p className="text-lg font-medium">{lastLog.decision}</p>
          {lastLog.nextStep && (
            <div className="mt-4 pt-4 border-t border-white/5 flex gap-2 items-center text-sm text-primary/80">
              <span className="font-bold">NEXT STEP:</span>
              {lastLog.nextStep}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
