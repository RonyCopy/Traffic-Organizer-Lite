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
  AlertCircle,
  Package,
  Settings2,
  XCircle,
  Pause,
  ChevronDown,
  Zap
} from "lucide-react";
import { useEffect, useState } from "react";
import { plannerStorage, DayPlan } from "@/lib/planner-storage";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useActiveOffer } from "@/hooks/useActiveOffer";
import { offersStorage, OfferStatus } from "@/utils/offersStorage";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function Dashboard() {
  const activeOffer = useActiveOffer();
  const allOffers = Object.values(offersStorage.getOffers());
  const [, setLocation] = useLocation();
  const { data: logs, isLoading } = useLogs();
  const { toast } = useToast();
  const [dayPlan, setDayPlan] = useState<DayPlan>({ tasks: [] });
  const [hasPendingYesterday, setHasPendingYesterday] = useState(false);
  const [consecutiveDays, setConsecutiveDays] = useState(0);

  const statusColors: Record<OfferStatus, string> = {
    creating: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    testing: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    validated: "bg-green-500/10 text-green-500 border-green-500/20",
    paused: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    not_validated: "bg-red-500/10 text-red-500 border-red-500/20",
    scaling: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    pre_scale: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
  };

  const statusLabels: Record<OfferStatus, string> = {
    creating: "Criando",
    testing: "Testando",
    validated: "Validada",
    pre_scale: "Pré-Escala",
    scaling: "Escalando",
    paused: "Pausada",
    not_validated: "Não Validada",
  };
  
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
  }, [activeOffer]);

  const toggleTask = (index: number) => {
    plannerStorage.toggleTask(today, index);
  };

  if (!activeOffer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Package className="w-16 h-16 text-muted-foreground opacity-20" />
        <h2 className="text-xl font-semibold">Nenhuma oferta ativa</h2>
        <p className="text-muted-foreground">Selecione ou crie uma oferta para começar</p>
        <Button onClick={() => setLocation("/offers")}>Ir para Gerenciador</Button>
      </div>
    );
  }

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

  const totalInvestment = logs?.reduce((acc, log) => acc + Number(log.investment), 0) || 0;
  const totalRevenue = logs?.reduce((acc, log) => acc + Number(log.revenue), 0) || 0;
  const avgRoi = totalInvestment > 0 ? (totalRevenue / totalInvestment).toFixed(2) : "0.00";

  const completedCount = dayPlan.tasks.filter(t => t.completed).length;
  const totalCount = dayPlan.tasks.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const [dailyFocus, setDailyFocus] = useState(() => localStorage.getItem(`focus_${activeOffer.id}`) || "");
  const saveFocus = () => {
    localStorage.setItem(`focus_${activeOffer.id}`, dailyFocus);
    toast({ 
      title: "Foco Salvo",
      description: "Seu foco diário foi atualizado com sucesso."
    });
  };

  if (isLoading) return <div className="p-8 text-center animate-pulse">Iniciando Sistema...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="font-mono border-primary/20 text-primary gap-2">
                  <Package className="w-4 h-4" />
                  OFERTA: {activeOffer.name}
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {allOffers.map(offer => (
                  <DropdownMenuItem 
                    key={offer.id} 
                    onClick={() => offersStorage.setActiveOfferId(offer.id)}
                    className={activeOffer.id === offer.id ? "bg-primary/10 text-primary" : ""}
                  >
                    {offer.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="text-muted-foreground font-mono text-sm">
            {format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        
        <div className={`px-6 py-4 rounded-2xl border ${statusColors[activeOffer.status]} backdrop-blur-md flex items-center gap-6 shadow-sm`}>
          <div>
            <div className="text-[10px] font-mono uppercase text-muted-foreground/70 mb-0.5">Status da Oferta</div>
            <div className="text-xl font-black tracking-tight">{statusLabels[activeOffer.status]}</div>
          </div>
          <div className="h-8 w-px bg-border/20" />
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-mono uppercase text-muted-foreground/70 mb-0.5">ROI Médio</div>
            <div className={`text-xl font-black ${Number(avgRoi) >= 2 ? "text-green-500" : Number(avgRoi) >= 1.5 ? "text-yellow-500" : "text-red-500"}`}>
              {avgRoi}x
            </div>
          </div>
          <div className="flex gap-1 ml-2">
            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-black/5" onClick={() => offersStorage.updateOfferStatus(activeOffer.id, 'not_validated')}>
              <XCircle className="w-4 h-4 text-red-500/70" />
            </Button>
            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-black/5" onClick={() => offersStorage.updateOfferStatus(activeOffer.id, 'paused')}>
              <Pause className="w-4 h-4 text-gray-500/70" />
            </Button>
            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-black/5" onClick={() => offersStorage.updateOfferStatus(activeOffer.id, 'validated')}>
              <CheckCircle2 className="w-4 h-4 text-green-500/70" />
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Foco do Dia */}
          <div className="glass-card rounded-2xl p-6 border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-primary" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-primary">🔥 Foco do Dia</h2>
            </div>
            <div className="flex gap-3">
              <Input 
                placeholder="Qual o seu único foco hoje?" 
                value={dailyFocus}
                onChange={(e) => setDailyFocus(e.target.value)}
                className="bg-background/40 border-primary/10 focus-visible:ring-primary/20 text-lg py-6"
              />
              <Button onClick={saveFocus} size="lg" className="px-8 shadow-lg shadow-primary/20">Salvar</Button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              label="ROI" 
              value={lastLog ? `${Number(lastLog.roi).toFixed(2)}x` : "0.00x"} 
              icon={<TrendingUp className="w-4 h-4" />}
              className={lastRoi >= 2 ? "border-green-500/20" : ""}
            />
            <StatCard 
              label="CPA" 
              value={`R$${lastLog ? Number(lastLog.cpa).toFixed(2) : "0.00"}`} 
              icon={<Target className="w-4 h-4" />} 
            />
            <StatCard 
              label="Investimento" 
              value={`R$${totalInvestment.toLocaleString()}`} 
              icon={<DollarSign className="w-4 h-4" />} 
            />
            <StatCard 
              label="Receita" 
              value={`R$${totalRevenue.toLocaleString()}`} 
              icon={<TrendingUp className="w-4 h-4" />} 
            />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono text-muted-foreground uppercase">Protocolo de Hoje</h2>
            <div className="text-sm font-bold">{completedCount}/{totalCount}</div>
          </div>
          <Progress value={progressPercent} className="h-1.5 mb-6" />
          <div className="space-y-2">
            {dayPlan.tasks.map((task, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex items-center gap-3 p-2.5 rounded-xl border text-sm transition-all cursor-pointer",
                  task.completed 
                    ? "bg-green-500/5 border-green-500/10 text-green-500/60" 
                    : "bg-white/5 border-transparent text-muted-foreground hover:border-white/10"
                )}
                onClick={() => toggleTask(i)}
              >
                {task.completed ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Circle className="w-4 h-4 shrink-0" />}
                <span className={cn(task.completed && "line-through")}>{task.text}</span>
              </div>
            ))}
          </div>
        </div>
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
