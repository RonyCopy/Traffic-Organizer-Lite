import { useLogs } from "@/hooks/use-logs";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { cn } from "@/lib/utils";
import { useActiveOffer } from "@/hooks/useActiveOffer";

export default function History() {
  const activeOffer = useActiveOffer();
  const { data: logs, isLoading } = useLogs();
  const [roiFilter, setRoiFilter] = useState("all");

  if (!activeOffer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-muted-foreground">
        <p>Selecione uma oferta para ver o histórico</p>
      </div>
    );
  }

  const filteredLogs = logs?.filter(log => {
    const roi = Number(log.roi);
    if (roiFilter === "valid") return roi >= 2;
    if (roiFilter === "adjust") return roi >= 1.8 && roi < 2;
    if (roiFilter === "pause") return roi < 1.8;
    return true;
  }) || [];

  // Prepare chart data (reverse to show chronological order)
  const chartData = [...(logs || [])].reverse().map(log => ({
    date: format(new Date(log.date), "dd/MM"),
    roi: Number(log.roi),
    revenue: Number(log.revenue)
  }));

  const getRowColor = (roiStr: string) => {
    const roi = Number(roiStr);
    if (roi >= 2) return "bg-green-500/5 hover:bg-green-500/10 border-l-2 border-l-green-500";
    if (roi >= 1.8) return "bg-yellow-500/5 hover:bg-yellow-500/10 border-l-2 border-l-yellow-500";
    return "bg-red-500/5 hover:bg-red-500/10 border-l-2 border-l-red-500";
  };

  const getBadgeColor = (roiStr: string) => {
    const roi = Number(roiStr);
    if (roi >= 2) return "text-green-400";
    if (roi >= 1.8) return "text-yellow-400";
    return "text-red-400";
  };

  if (isLoading) return <div className="p-8 text-center animate-pulse">Carregando Histórico...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Histórico de Performance</h1>
          <p className="text-muted-foreground mt-1">Análise temporal da oferta: <span className="text-primary font-bold">{activeOffer.name}</span></p>
        </div>
        
        <Select value={roiFilter} onValueChange={setRoiFilter}>
          <SelectTrigger className="w-[180px] bg-background/50">
            <SelectValue placeholder="Filtrar por Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Registros</SelectItem>
            <SelectItem value="valid">Validado (ROI 2+)</SelectItem>
            <SelectItem value="adjust">Ajustar (ROI 1.8-2)</SelectItem>
            <SelectItem value="pause">Pausar (ROI &lt; 1.8)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Chart */}
      <Card className="p-6 bg-card/50 border-white/5">
        <h3 className="text-sm font-mono text-muted-foreground mb-6 uppercase tracking-wider">Tendência de ROI</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRoi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} domain={[0, 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area 
                type="monotone" 
                dataKey="roi" 
                stroke="#22c55e" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRoi)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Table */}
      <div className="rounded-xl border border-white/5 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="w-[120px]">Data</TableHead>
              <TableHead className="text-right">Investimento</TableHead>
              <TableHead className="text-right">Receita</TableHead>
              <TableHead className="text-center font-bold">ROI</TableHead>
              <TableHead>Decisão</TableHead>
              <TableHead className="hidden md:table-cell">Próximo Passo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  Nenhum registro encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => (
                <TableRow key={log.id} className={cn("border-white/5 transition-colors", getRowColor(log.roi))}>
                  <TableCell className="font-mono text-muted-foreground">
                    {log.date ? format(new Date(log.date), "dd/MM/yyyy", { locale: ptBR }) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    R$ {Number(log.investment || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    R$ {Number(log.revenue || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className={cn("text-center font-bold font-mono text-lg", getBadgeColor(log.roi || "0"))}>
                    {Number(log.roi || 0).toFixed(2)}x
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate" title={log.decision}>
                    {log.decision}
                  </TableCell>
                  <TableCell className="hidden md:table-cell max-w-[200px] truncate text-muted-foreground" title={log.nextStep || ''}>
                    {log.nextStep || '-'}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
