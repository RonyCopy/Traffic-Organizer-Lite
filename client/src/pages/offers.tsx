
import { useState, useEffect } from "react";
import { offersStorage, Offer, OfferStatus } from "@/utils/offersStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Check, Play, Pause, XCircle, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<OfferStatus, string> = {
  creating: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  testing: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  validated: "bg-green-500/10 text-green-500 border-green-500/20",
  pre_scale: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
  scaling: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  paused: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  not_validated: "bg-red-500/10 text-red-500 border-red-500/20",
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

export default function Offers() {
  const [offers, setOffers] = useState<Record<string, Offer>>(offersStorage.getOffers());
  const [activeId, setActiveId] = useState<string | null>(offersStorage.getActiveOfferId());
  const [newOfferName, setNewOfferName] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const handleStorage = () => {
      setOffers(offersStorage.getOffers());
      setActiveId(offersStorage.getActiveOfferId());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleCreateOffer = () => {
    if (!newOfferName.trim()) return;
    offersStorage.createOffer(newOfferName);
    setNewOfferName("");
    toast({ title: "Oferta criada com sucesso" });
  };

  const handleSelectOffer = (id: string) => {
    offersStorage.setActiveOfferId(id);
    toast({ title: "Oferta ativa alterada" });
  };

  const handleUpdateStatus = (id: string, status: OfferStatus) => {
    offersStorage.updateOfferStatus(id, status);
  };

  const offerList = Object.values(offers).sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciador de Ofertas</h1>
          <p className="text-muted-foreground">Crie e gerencie seus testes de ofertas</p>
        </div>
        <div className="flex gap-2">
          <Input 
            placeholder="Nome da nova oferta..." 
            value={newOfferName}
            onChange={(e) => setNewOfferName(e.target.value)}
            className="w-64"
          />
          <Button onClick={handleCreateOffer}>
            <Plus className="w-4 h-4 mr-2" /> Nova Oferta
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offerList.map((offer) => (
          <Card key={offer.id} className={`hover-elevate transition-all ${activeId === offer.id ? 'border-primary ring-1 ring-primary' : ''}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
              <CardTitle className="text-lg font-bold truncate">{offer.name}</CardTitle>
              <Badge className={statusColors[offer.status]}>
                {statusLabels[offer.status]}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground mb-4 font-mono">
                Criada em: {offer.created_at}
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Button 
                  size="sm" 
                  variant={activeId === offer.id ? "default" : "outline"}
                  onClick={() => handleSelectOffer(offer.id)}
                  className="flex-1"
                >
                  {activeId === offer.id ? "Ativa" : "Ativar"}
                </Button>
                
                <div className="flex gap-1">
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'creating')} title="Criando">
                    <Plus className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'testing')} title="Testando">
                    <Play className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'validated')} title="Validar">
                    <Check className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'pre_scale')} title="Pré-Escala">
                    <TrendingUp className="w-3 h-3 text-indigo-400" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'scaling')} title="Escalar">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'paused')} title="Pausar">
                    <Pause className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => handleUpdateStatus(offer.id, 'not_validated')} title="Invalidar">
                    <XCircle className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
