import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDailyLogSchema, type InsertDailyLog } from "@shared/schema";
import { useCreateLog } from "@/hooks/use-logs";
import { useLocation } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { useActiveOffer } from "@/hooks/useActiveOffer";
import { Package } from "lucide-react";

export default function DailyLog() {
  const activeOffer = useActiveOffer();
  const [, setLocation] = useLocation();
  const { mutate, isPending } = useCreateLog();
  const { toast } = useToast();

  const form = useForm<InsertDailyLog>({
    resolver: zodResolver(insertDailyLogSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      investment: "0",
      revenue: "0",
      cpa: "0",
      roi: "0",
      ctr: "0",
      linksCreated: 0,
      decision: "",
      error: "",
      learning: "",
      nextStep: "",
    },
  });

  // Watch values to auto-calculate ROI and CPA
  const investment = form.watch("investment");
  const revenue = form.watch("revenue");

  useEffect(() => {
    const inv = parseFloat(investment as string) || 0;
    const rev = parseFloat(revenue as string) || 0;
    
    if (inv > 0) {
      const roi = (rev / inv).toFixed(2);
      form.setValue("roi", roi);
    }
  }, [investment, revenue, form]);

  if (!activeOffer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Package className="w-16 h-16 text-muted-foreground opacity-20" />
        <h2 className="text-xl font-semibold">Nenhuma oferta ativa</h2>
        <p className="text-muted-foreground">Selecione uma oferta no Gerenciador para registrar logs</p>
        <Button onClick={() => setLocation("/offers")}>Ir para Gerenciador</Button>
      </div>
    );
  }

  const onSubmit = (data: InsertDailyLog) => {
    mutate(data, {
      onSuccess: () => {
        toast({
          title: "Log Saved",
          description: "Your daily data has been recorded successfully.",
        });
        setLocation("/");
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Daily Log</h1>
          <p className="text-muted-foreground mt-1">Record today's metrics and learnings.</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-8 border border-white/5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Date Field */}
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} className="w-full md:w-48 bg-background/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="investment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Investment ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} className="bg-background/50 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="revenue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Revenue ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} className="bg-background/50 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="roi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary font-bold">ROI (x)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} className="bg-primary/10 border-primary/20 text-primary font-mono font-bold" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cpa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPA ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} className="bg-background/50 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ctr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CTR (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" {...field} className="bg-background/50 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="linksCreated"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Links Created</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        {...field} 
                        onChange={e => field.onChange(parseInt(e.target.value))}
                        className="bg-background/50 font-mono" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="h-px bg-border my-8" />

            {/* Qualitative Data */}
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="decision"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Key Decision</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="What is the single most important decision you made today?" 
                        className="bg-background/50 min-h-[80px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="error"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-red-400">Error Identified</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="What went wrong?" 
                          className="bg-red-950/10 border-red-500/20 focus:border-red-500/50 min-h-[80px]" 
                          {...field} 
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="learning"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-yellow-400">Key Learning</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="What did you learn from the data?" 
                          className="bg-yellow-950/10 border-yellow-500/20 focus:border-yellow-500/50 min-h-[80px]" 
                          {...field} 
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="nextStep"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-green-400">Next Action Step</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="What is the immediate next step based on today's data?" 
                        className="bg-green-950/10 border-green-500/20 focus:border-green-500/50 min-h-[80px]" 
                        {...field} 
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-5 w-5" /> Save Daily Log
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
