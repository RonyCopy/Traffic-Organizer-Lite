import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, addDays, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { plannerStorage, DayPlan } from "@/lib/planner-storage";
import { Plus, Trash2, Calendar, CheckCircle2, Circle, Package, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActiveOffer } from "@/hooks/useActiveOffer";
import { useLocation } from "wouter";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default function Planner() {
  const activeOffer = useActiveOffer();
  const [, setLocation] = useLocation();
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [plan, setPlan] = useState<DayPlan>({ title: "", tasks: [] });
  const [newTaskText, setNewTaskText] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setPlan(plannerStorage.getDayPlan(selectedDate));
  }, [selectedDate, activeOffer]);

  if (!activeOffer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Package className="w-16 h-16 text-muted-foreground opacity-20" />
        <h2 className="text-xl font-semibold">Nenhuma oferta ativa</h2>
        <p className="text-muted-foreground">Selecione uma oferta para gerenciar o planner</p>
        <Button onClick={() => setLocation("/offers")}>Ir para Gerenciador</Button>
      </div>
    );
  }

  const handleSave = () => {
    plannerStorage.saveDayPlan(selectedDate, plan);
    toast({
      title: "Plano salvo",
      description: `O protocolo para ${format(selectedDate, "dd/MM")} foi atualizado.`,
    });
  };

  const addTask = () => {
    if (!newTaskText.trim()) return;
    setPlan(prev => ({
      ...prev,
      tasks: [...prev.tasks, { text: newTaskText, completed: false }]
    }));
    setNewTaskText("");
  };

  const removeTask = (index: number) => {
    setPlan(prev => ({
      ...prev,
      tasks: prev.tasks.filter((_, i) => i !== index)
    }));
  };

  const toggleTask = (index: number) => {
    const newTasks = [...plan.tasks];
    newTasks[index].completed = !newTasks[index].completed;
    setPlan({ ...plan, tasks: newTasks });
  };

  const nextDays = Array.from({ length: 14 }, (_, i) => addDays(startOfToday(), i));
  const completedCount = plan.tasks.filter(t => t.completed).length;
  const totalCount = plan.tasks.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Planejador de Protocolos</h1>
        <p className="text-muted-foreground font-mono mt-1 text-sm">
          Planeje sua disciplina. O Dashboard priorizará estes protocolos.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Date Selector */}
        <div className="space-y-4">
          <h3 className="text-xs font-mono text-muted-foreground uppercase flex items-center gap-2 tracking-widest">
            <Calendar className="w-4 h-4" /> Selecionar Data
          </h3>
          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
            {nextDays.map((date) => {
              const isSelected = format(date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd");
              return (
                <Button
                  key={date.toISOString()}
                  variant={isSelected ? "default" : "outline"}
                  className={cn(
                    "justify-start text-left h-auto py-3 px-4 min-w-[120px] transition-all duration-200",
                    isSelected ? "shadow-lg shadow-primary/20 ring-1 ring-primary/50" : "hover:bg-white/5 border-white/5"
                  )}
                  onClick={() => setSelectedDate(date)}
                >
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase opacity-60 font-mono">
                      {format(date, "EEE", { locale: ptBR })}
                    </span>
                    <span className="font-bold text-base">{format(date, "dd/MM")}</span>
                  </div>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Editor */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="glass-card border-white/5 shadow-2xl shadow-black/20 overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-white/5 flex flex-row items-center justify-between space-y-0 py-6">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-black">
                    {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Progresso</div>
                    <Progress value={progressPercent} className="h-1.5 w-24" />
                    <div className="text-[10px] font-mono text-primary font-bold">{Math.round(progressPercent)}%</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => setIsExpanded(!isExpanded)} className="text-muted-foreground">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </Button>
                <Button onClick={handleSave} className="shadow-lg shadow-primary/20 px-6">Salvar</Button>
              </div>
            </CardHeader>
            {isExpanded && (
              <CardContent className="space-y-8 p-8 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-3">
                  <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] ml-1">Título do Protocolo</label>
                  <Input
                    value={plan.title}
                    onChange={(e) => setPlan(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Ex: Melhoria de Oferta"
                    className="text-xl font-bold bg-white/5 border-white/10 h-14 focus-visible:ring-primary/30"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between ml-1">
                    <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">Tarefas e Subtarefas</label>
                    <span className="text-[10px] font-mono text-muted-foreground">{plan.tasks.length} ITENS</span>
                  </div>
                  
                  <div className="space-y-3">
                    {plan.tasks.map((task, index) => (
                      <div key={index} className={cn(
                        "flex items-center gap-4 p-4 rounded-2xl border transition-all group",
                        task.completed 
                          ? "bg-green-500/5 border-green-500/10 text-muted-foreground/50" 
                          : "bg-white/5 border-transparent hover:border-white/10"
                      )}>
                        <div className="cursor-pointer transition-transform active:scale-90" onClick={() => toggleTask(index)}>
                          {task.completed ? 
                            <CheckCircle2 className="w-6 h-6 text-green-500/50" /> : 
                            <Circle className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                          }
                        </div>
                        <span className={cn(
                          "flex-1 text-sm font-medium transition-all",
                          task.completed && "line-through"
                        )}>
                          {task.text}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl"
                          onClick={() => removeTask(index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Input
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      placeholder="Adicionar novo item ao protocolo..."
                      className="bg-white/5 border-white/5 h-12 rounded-xl focus-visible:ring-primary/20"
                      onKeyDown={(e) => e.key === "Enter" && addTask()}
                    />
                    <Button variant="secondary" onClick={addTask} size="lg" className="rounded-xl px-6">
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
