import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, addDays, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { plannerStorage, DayPlan } from "@/lib/planner-storage";
import { Plus, Trash2, Calendar, CheckCircle2, Circle, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActiveOffer } from "@/hooks/useActiveOffer";
import { useLocation } from "wouter";

export default function Planner() {
  const activeOffer = useActiveOffer();
  const [, setLocation] = useLocation();
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [plan, setPlan] = useState<DayPlan>({ title: "", tasks: [] });
  const [newTaskText, setNewTaskText] = useState("");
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

  const nextDays = Array.from({ length: 14 }, (_, i) => addDays(startOfToday(), i));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Planner</h1>
        <p className="text-muted-foreground font-mono mt-1 text-sm">
          Planeje sua disciplina. O Dashboard priorizará estes protocolos.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Date Selector */}
        <div className="space-y-2">
          <h3 className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Selecionar Data
          </h3>
          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
            {nextDays.map((date) => {
              const isSelected = format(date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd");
              return (
                <Button
                  key={date.toISOString()}
                  variant={isSelected ? "default" : "outline"}
                  className="justify-start text-left h-auto py-3 px-4 min-w-[120px]"
                  onClick={() => setSelectedDate(date)}
                >
                  <div className="flex flex-col">
                    <span className="text-xs uppercase opacity-60">
                      {format(date, "EEE", { locale: ptBR })}
                    </span>
                    <span className="font-bold">{format(date, "dd/MM")}</span>
                  </div>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Editor */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="glass-card border-white/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-xl font-bold">
                Protocolo: {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
              </CardTitle>
              <Button onClick={handleSave}>Salvar Alterações</Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase">Título do Protocolo</label>
                <Input
                  value={plan.title}
                  onChange={(e) => setPlan(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Ex: Melhoria de Oferta"
                  className="text-lg font-bold bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-4">
                <label className="text-xs font-mono text-muted-foreground uppercase">Tarefas e Subtarefas</label>
                <div className="space-y-2">
                  {plan.tasks.map((task, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 group">
                      <div className="cursor-pointer" onClick={() => {
                        const newTasks = [...plan.tasks];
                        newTasks[index].completed = !newTasks[index].completed;
                        setPlan({ ...plan, tasks: newTasks });
                      }}>
                        {task.completed ? 
                          <CheckCircle2 className="w-5 h-5 text-green-500" /> : 
                          <Circle className="w-5 h-5 text-muted-foreground" />
                        }
                      </div>
                      <span className={task.completed ? "line-through text-muted-foreground" : ""}>
                        {task.text}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                        onClick={() => removeTask(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Adicionar nova tarefa..."
                    className="bg-white/5 border-white/10"
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                  />
                  <Button variant="secondary" onClick={addTask}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
