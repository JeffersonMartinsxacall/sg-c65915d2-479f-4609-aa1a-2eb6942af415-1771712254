import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { crmValidationService } from "@/services/crmValidationService";
import { useToast } from "@/hooks/use-toast";
import { 
  CheckCircle2, 
  XCircle, 
  Search,
  TrendingUp,
  AlertTriangle,
  Eye,
  ExternalLink,
  Star,
  Award
} from "lucide-react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function VerifiedDoctors() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "high-trust" | "inactive">("all");
  const [stats, setStats] = useState({
    totalDoctors: 0,
    activeDoctors: 0,
    highTrustDoctors: 0,
    totalValidations: 0
  });
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [validationHistory, setValidationHistory] = useState<any[]>([]);
  const [inactiveReason, setInactiveReason] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [searchQuery, activeTab, doctors]);

  const loadData = async () => {
    const stats = await crmValidationService.getValidationStats();
    setStats(stats);

    const filters: any = {};
    
    if (activeTab === "high-trust") {
      filters.minTrustScore = 80;
      filters.isActive = true;
    } else if (activeTab === "inactive") {
      filters.isActive = false;
    }

    const doctorsList = await crmValidationService.listVerifiedDoctors(filters);
    setDoctors(doctorsList);
  };

  const filterDoctors = () => {
    let filtered = [...doctors];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(doc => 
        doc.full_name?.toLowerCase().includes(query) ||
        doc.crm?.toLowerCase().includes(query) ||
        doc.uf?.toLowerCase().includes(query)
      );
    }

    setFilteredDoctors(filtered);
  };

  const viewDoctorHistory = async (doctor: any) => {
    setSelectedDoctor(doctor);
    const history = await crmValidationService.getValidationHistory(doctor.crm, doctor.uf);
    setValidationHistory(history);
  };

  const markAsInactive = async (crm: string, uf: string) => {
    if (!inactiveReason.trim()) {
      toast({
        title: "Informe o motivo",
        description: "É obrigatório informar o motivo da inativação.",
        variant: "destructive"
      });
      return;
    }

    try {
      await crmValidationService.markDoctorInactive(crm, uf, inactiveReason);
      toast({
        title: "Médico marcado como inativo",
        description: "O CRM foi desativado no sistema."
      });
      setInactiveReason("");
      setSelectedDoctor(null);
      loadData();
    } catch (error) {
      toast({
        title: "Erro ao desativar",
        variant: "destructive"
      });
    }
  };

  const getTrustColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-100";
    if (score >= 50) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getTrustLabel = (score: number) => {
    if (score >= 80) return "Alta Confiança";
    if (score >= 50) return "Confiança Média";
    return "Baixa Confiança";
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Médicos Verificados</h1>
            <p className="text-gray-600 mt-1">Sistema de cache e validação de CRM</p>
          </div>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="bg-blue-100 p-3 rounded-full">
                <Award className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-blue-600 font-medium">Total de Médicos</p>
                <p className="text-2xl font-bold text-blue-900">{stats.totalDoctors}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-green-600 font-medium">Ativos</p>
                <p className="text-2xl font-bold text-green-900">{stats.activeDoctors}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-purple-50 border-purple-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="bg-purple-100 p-3 rounded-full">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-purple-600 font-medium">Alta Confiança</p>
                <p className="text-2xl font-bold text-purple-900">{stats.highTrustDoctors}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-orange-50 border-orange-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="bg-orange-100 p-3 rounded-full">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-orange-600 font-medium">Validações</p>
                <p className="text-2xl font-bold text-orange-900">{stats.totalValidations}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Busca */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Buscar por nome, CRM ou UF..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
          <TabsList className="mb-6 w-full justify-start">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              Todos
              <Badge variant="secondary" className="ml-2">{stats.totalDoctors}</Badge>
            </TabsTrigger>
            <TabsTrigger value="high-trust" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Alta Confiança
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-700">{stats.highTrustDoctors}</Badge>
            </TabsTrigger>
            <TabsTrigger value="inactive" className="flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              Inativos
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <div className="grid gap-4">
              {filteredDoctors.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <h3 className="text-lg font-medium text-gray-900">Nenhum médico encontrado</h3>
                  <p className="text-gray-500">
                    {searchQuery 
                      ? "Tente ajustar sua busca"
                      : "Nenhum médico verificado nesta categoria ainda"
                    }
                  </p>
                </div>
              ) : (
                filteredDoctors.map((doctor) => (
                  <Card key={`${doctor.crm}-${doctor.uf}`} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">
                              {doctor.full_name || "Nome não informado"}
                            </h3>
                            {doctor.status === 'active' ? (
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Ativo
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <XCircle className="h-3 w-3 mr-1" />
                                Inativo
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <span className="font-medium">CRM: {doctor.crm}/{doctor.uf}</span>
                            <span>•</span>
                            <span>{doctor.total_prescriptions || 0} receitas aprovadas</span>
                          </div>

                          {doctor.specialties && doctor.specialties.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {doctor.specialties.map((spec: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {spec}
                                </Badge>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">Score de Confiança:</span>
                              <Badge className={getTrustColor(doctor.trust_score || 0)}>
                                <Star className="h-3 w-3 mr-1" />
                                {doctor.trust_score || 0}/100 - {getTrustLabel(doctor.trust_score || 0)}
                              </Badge>
                            </div>
                          </div>

                          {doctor.verified_at && (
                            <p className="text-xs text-gray-500 mt-2">
                              Verificado em: {new Date(doctor.verified_at).toLocaleDateString('pt-BR')}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => viewDoctorHistory(doctor)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Histórico
                          </Button>

                          <a
                            href={`https://portal.cfm.org.br/busca-medicos/?nome=&crm=${doctor.crm}&uf=${doctor.uf}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Portal CFM
                          </a>

                          {doctor.status === 'active' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Desativar
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Desativar Médico</DialogTitle>
                                </DialogHeader>
                                <div className="py-4">
                                  <p className="text-sm text-gray-600 mb-4">
                                    Você está prestes a marcar o CRM <strong>{doctor.crm}/{doctor.uf}</strong> como inativo.
                                    Informe o motivo:
                                  </p>
                                  <Textarea
                                    value={inactiveReason}
                                    onChange={(e) => setInactiveReason(e.target.value)}
                                    placeholder="Ex: CRM cassado pelo CFM, médico falecido, etc."
                                  />
                                </div>
                                <DialogFooter>
                                  <Button 
                                    variant="destructive" 
                                    onClick={() => markAsInactive(doctor.crm, doctor.uf)}
                                  >
                                    Confirmar Desativação
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Modal de Histórico */}
      {selectedDoctor && (
        <Dialog open={!!selectedDoctor} onOpenChange={(open) => !open && setSelectedDoctor(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Histórico de Validações - CRM {selectedDoctor.crm}/{selectedDoctor.uf}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Informações do Médico</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Nome:</span>
                    <span className="ml-2 font-medium">{selectedDoctor.full_name || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">CRM:</span>
                    <span className="ml-2 font-medium">{selectedDoctor.crm}/{selectedDoctor.uf}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Score:</span>
                    <span className="ml-2 font-medium">{selectedDoctor.trust_score}/100</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Receitas:</span>
                    <span className="ml-2 font-medium">{selectedDoctor.total_prescriptions}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Histórico de Validações</h4>
                {validationHistory.length === 0 ? (
                  <p className="text-gray-500 text-sm">Nenhuma validação registrada ainda.</p>
                ) : (
                  <div className="space-y-3">
                    {validationHistory.map((log: any) => (
                      <div key={log.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            {log.validation_result === 'valid' ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : log.validation_result === 'invalid' ? (
                              <XCircle className="h-5 w-5 text-red-600" />
                            ) : (
                              <AlertTriangle className="h-5 w-5 text-yellow-600" />
                            )}
                            <span className="font-medium capitalize">{log.validation_result}</span>
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(log.created_at).toLocaleString('pt-BR')}
                          </span>
                        </div>

                        <div className="text-sm space-y-1">
                          <p>
                            <span className="text-gray-600">Método:</span>
                            <Badge variant="outline" className="ml-2 text-xs">{log.validation_method}</Badge>
                          </p>
                          {log.confidence_score && (
                            <p>
                              <span className="text-gray-600">Confiança:</span>
                              <span className="ml-2 font-medium">{(log.confidence_score * 100).toFixed(0)}%</span>
                            </p>
                          )}
                          {log.validation_notes && (
                            <p className="text-gray-600 mt-2 italic">
                              "{log.validation_notes}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}