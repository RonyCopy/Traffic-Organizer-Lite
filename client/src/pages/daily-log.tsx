import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDailyLogSchema, type InsertDailyLog } from "@shared/schema";
import { useCreateLog } from "@/hooks/use-logs";
import { useLocation } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Package, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { useActiveOffer } from "@/hooks/useActiveOffer";
import { offersStorage } from "@/utils/offersStorage";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DailyLog() {
  const activeOffer = useActiveOffer();
  const allOffers = Object.values(offersStorage.getOffers());
  const [, setLocation] = useLocation();
  const { mutate, isPending } = useCreateLog();
  const { toast } = useToast();

  const form = useForm<InsertDailyLog>({
    resolver: zodResolver(insertDailyLogSchema),
    defaultValues: {
      offerId: activeOffer ? parseInt(activeOffer.id.replace('offer_', '')) : 0,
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

  useEffect(() => {
    if (activeOffer) {
      form.setValue("offerId", parseInt(activeOffer.id.replace('offer_', '')));
    }
  }, [activeOffer, form]);

  // Watch values to auto-calculate ROI and CPA
  const investment = form.watch("investment");
  const revenue = form.watch("revenue");

  useEffect(() => {
    const inv = parseFloat(investment as string) || 0;
    const rev = parseFloat(revenue as string) || 0;
    
    if (inv > 0) {
      const roiValue = rev / inv;
      form.setValue("roi", roiValue.toString());
    } else {
      form.setValue("roi", "0");
    }
  }, [investment, revenue, form]);

  if (allOffers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Package className="w-16 h-16 text-muted-foreground opacity-20" />
        <h2 className="text-xl font-semibold text-center">Você precisa criar uma oferta antes de registrar métricas.</h2>
        <Button onClick={() => setLocation("/offers")}>Ir para Ofertas</Button>
      </div>
    );
  }

  const onSubmit = (data: InsertDailyLog) => {
    if (!data.offerId) {
      toast({
        title: "Erro",
        description: "Selecione uma oferta para salvar o registro.",
        variant: "destructive",
      });
      return;
    }
    mutate(data, {
      onSuccess: () => {
        toast({
          title: "Registro Salvo",
          description: "Seus dados diários foram registrados com sucesso.",
        });
        setLocation("/");
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Registro Diário</h1>
          <p className="text-muted-foreground mt-1">Registre as métricas e aprendizados de hoje.</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-8 border border-white/5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-primary/5 rounded-2xl border border-primary/10">
              {/* Offer Selection */}
              <FormField
                control={form.control}
                name="offerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary font-bold">Selecionar Oferta</FormLabel>
                    <Select 
                      onValueChange={(val) => {
                        field.onChange(parseInt(val));
                        offersStorage.setActiveOfferId(`offer_${val}`);
                      }} 
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-background border-primary/20 h-12">
                          <SelectValue placeholder="Escolha uma oferta" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {allOffers.map((o) => (
                          <SelectItem key={o.id} value={o.id.replace('offer_', '')}>
                            {o.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date Field */}
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-muted-foreground">Data do Registro</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} className="bg-background border-white/10 h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-widest border-b border-white/5 pb-2">Métricas Financeiras</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="investment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Investimento ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} className="bg-background/50 h-11 font-mono" />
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
                      <FormLabel>Faturamento ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} className="bg-background/50 h-11 font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="roi"
                  render={({ field }) => (
                    <FormItem className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                      <FormLabel className="text-primary font-bold">ROI Estimado</FormLabel>
                      <FormControl>
                        <div className="text-3xl font-black text-primary font-mono">{Number(field.value).toFixed(2)}x</div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-widest border-b border-white/5 pb-2">Métricas de Conversão</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="cpa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CPA ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} className="bg-background/50 h-11 font-mono" />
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
                        <Input type="number" step="0.1" {...field} className="bg-background/50 h-11 font-mono" />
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
                      <FormLabel>Checkouts Criados</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          value={field.value ?? ""}
                          onChange={e => field.onChange(e.target.value === "" ? 0 : parseInt(e.target.value))}
                          className="bg-background/50 h-11 font-mono" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="h-px bg-border my-8" />

            {/* Qualitative Data */}
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="decision"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold">Decisão Principal</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Qual foi a decisão mais importante de hoje?" 
                        className="bg-background/40 border-white/10 focus-visible:ring-primary/20 text-lg min-h-[100px]" 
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
                      <FormLabel className="text-red-400">Erro Identificado</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="O que deu errado hoje?" 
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
                      <FormLabel className="text-yellow-400">Aprendizado Chave</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="O que você aprendeu com os dados?" 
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
                    <FormLabel className="text-green-400">Próximo Passo de Ação</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Qual é o próximo passo imediato baseado nos dados de hoje?" 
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
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-5 w-5" /> Salvar Registro Diário
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
