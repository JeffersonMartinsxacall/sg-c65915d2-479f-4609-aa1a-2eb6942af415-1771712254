import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pharmacyService } from "@/services/pharmacyService";
import { crmValidationService } from "@/services/crmValidationService";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Eye, 
  Clock,
  AlertTriangle,
  ExternalLink,
  Award
} from "lucide-react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function PharmacistDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("prescriptions");
  const [pendingPrescriptions, setPendingPrescriptions] = useState<any[]>([]);
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, pendingPrescriptions: 0 });
  const [crmValidations, setCrmValidations] = useState<Map<string, any>>(new Map());
  const { toast } = useToast();

  useEffect(() => {
    loadData();
    subscribeToUpdates();
  }, []);

  const loadData = async () => {
    const prescriptions = await pharmacyService.getPendingPrescriptions();
    setPendingPrescriptions(prescriptions);

    const orders = await pharmacyService.getPendingOrders();
    setPendingOrders(orders);

    // Validar CRMs das receitas pendentes
    if (pendingPrescriptions) {
      const validations = new Map();
      for (const prescription of pendingPrescriptions) {
        const crm = prescription.extracted_data?.crm;
        if (crm) {
          const validation = await crmValidationService.validateCrm(crm);
          validations.set(prescription.id, validation);
        }
      }
      setCrmValidations(validations);
    }

    setPrescriptions(pendingPrescriptions || []);
  };

  const subscribeToUpdates = () => {
    const channel = supabase
      .channel('pharmacist_dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'digital_prescriptions' }, () => loadData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_orders' }, () => loadData())
      .subscribe();

    return () => supabase.removeChannel(channel);
  };

  const handleApprovePrescription = async (id: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await pharmacyService.approvePrescription(id, user.id);
      toast({ title: "Receita aprovada com sucesso!" });
      setSelectedPrescription(null);
      loadData();
    } catch (error) {
      toast({ title: "Erro ao aprovar", variant: "destructive" });
    }
  };

  const handleRejectPrescription = async (id: string) => {
    if (!rejectionReason) {
      toast({ title: "Informe o motivo da rejeição", variant: "destructive" });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await pharmacyService.rejectPrescription(id, user.id, rejectionReason);
      toast({ title: "Receita rejeitada" });
      setSelectedPrescription(null);
      setRejectionReason("");
      loadData();
    } catch (error) {
      toast({ title: "Erro ao rejeitar", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Painel do Farmacêutico</h1>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/pharmacy/verified-doctors')}
              className="flex items-center gap-2"
            >
              <Award className="h-4 w-4" />
              Médicos Verificados
            </Button>
            <Card className="bg-blue-50 border-blue-200 p-4 flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-blue-600 font-medium">Receitas Pendentes</p>
                <p className="text-2xl font-bold text-blue-900">{pendingPrescriptions.length}</p>
              </div>
            </Card>
            <Card className="bg-orange-50 border-orange-200 p-4 flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-full">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-orange-600 font-medium">Pedidos Pendentes</p>
                <p className="text-2xl font-bold text-orange-900">{pendingOrders.length}</p>
              </div>
            </Card>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 w-full justify-start">
            <TabsTrigger value="prescriptions" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Validação de Receitas
              {pendingPrescriptions.length > 0 && (
                <Badge variant="destructive" className="ml-2">{pendingPrescriptions.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Separação de Pedidos
              {pendingOrders.length > 0 && (
                <Badge variant="secondary" className="ml-2">{pendingOrders.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prescriptions">
            <div className="grid gap-4">
              {pendingPrescriptions.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <h3 className="text-lg font-medium text-gray-900">Tudo em dia!</h3>
                  <p className="text-gray-500">Nenhuma receita pendente de análise.</p>
                </div>
              ) : (
                pendingPrescriptions.map((prescription) => {
                  const validation = crmValidations.get(prescription.id);
                  
                  return (
                    <Card key={prescription.id} className="overflow-hidden">
                      <CardContent className="p-0 flex flex-col md:flex-row">
                        {/* Image Preview */}
                        <div className="w-full md:w-48 h-48 bg-gray-100 relative group cursor-pointer" onClick={() => setSelectedPrescription(prescription)}>
                          <img 
                            src={prescription.prescription_image_url} 
                            alt="Receita" 
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="text-white h-8 w-8" />
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 flex-1">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-bold mb-1">
                                Paciente: {prescription.extracted_data?.patient_name || "Não identificado"}
                              </h3>
                              <p className="text-gray-600 text-sm">
                                Enviado em: {new Date(prescription.created_at).toLocaleString('pt-BR')}
                              </p>
                            </div>
                            <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
                              Pendente
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-gray-50 p-3 rounded text-sm">
                              <span className="text-gray-500 block text-xs uppercase mb-1">Médico Identificado</span>
                              <span className="font-medium">{prescription.extracted_data?.doctor_name || "---"}</span>
                            </div>
                            <div className="bg-gray-50 p-3 rounded text-sm">
                              <span className="text-gray-500 block text-xs uppercase mb-1">Data Receita</span>
                              <span className="font-medium">{prescription.extracted_data?.date || "---"}</span>
                            </div>
                          </div>

                          {/* OCR Matches */}
                          {prescription.extracted_data?.medications && (
                            <div className="mb-6">
                              <h4 className="text-sm font-semibold text-gray-700 mb-2">Medicamentos Identificados:</h4>
                              <div className="flex flex-wrap gap-2">
                                {prescription.extracted_data.medications.map((med: any, i: number) => (
                                  <Badge key={i} variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100">
                                    {med.name} {med.dosage && `(${med.dosage})`}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Dados Extraídos por OCR */}
                          <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2">Dados Extraídos (OCR):</h4>
                            
                            {/* Informações do Médico com Validação de CRM */}
                            {prescription.extracted_data?.doctor_name && (
                              <div className="space-y-2">
                                <p className="text-sm">
                                  <span className="font-medium">Médico:</span> {prescription.extracted_data.doctor_name}
                                </p>
                                
                                {prescription.extracted_data?.crm && (
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-sm">CRM:</span>
                                      <span className="text-sm">{prescription.extracted_data.crm}</span>
                                      
                                      {validation && (
                                        <>
                                          {validation.isValid ? (
                                            <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
                                              {validation.confidence === 'high' && '✓ Verificado'}
                                              {validation.confidence === 'medium' && '⚠ Primeira Verificação'}
                                              {validation.confidence === 'low' && '? Baixa Confiança'}
                                            </Badge>
                                          ) : (
                                            <Badge variant="destructive">
                                              ✗ CRM Inválido
                                            </Badge>
                                          )}
                                        </>
                                      )}
                                    </div>
                                    
                                    {validation?.doctor && (
                                      <div className="ml-4 text-xs text-gray-600 space-y-1">
                                        <p>📋 Nome: {validation.doctor.full_name}</p>
                                        {validation.doctor.specialties && validation.doctor.specialties.length > 0 && (
                                          <p>🏥 Especialidades: {validation.doctor.specialties.join(', ')}</p>
                                        )}
                                        <p>⭐ Score de Confiança: {validation.doctor.trust_score || 0}/100</p>
                                        <p>📝 Receitas Anteriores: {validation.doctor.total_prescriptions || 0}</p>
                                      </div>
                                    )}
                                    
                                    {validation?.warnings && validation.warnings.length > 0 && (
                                      <div className="ml-4 space-y-1">
                                        {validation.warnings.map((warning: string, idx: number) => (
                                          <p key={idx} className="text-xs text-yellow-600">⚠️ {warning}</p>
                                        ))}
                                      </div>
                                    )}
                                    
                                    {validation?.issues && validation.issues.length > 0 && (
                                      <div className="ml-4 space-y-1">
                                        {validation.issues.map((issue: string, idx: number) => (
                                          <p key={idx} className="text-xs text-red-600">❌ {issue}</p>
                                        ))}
                                      </div>
                                    )}
                                    
                                    {validation?.portalUrl && (
                                      <a 
                                        href={validation.portalUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-blue-600 hover:underline ml-4 flex items-center gap-1"
                                      >
                                        🔍 Verificar no Portal CFM
                                        <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex justify-end gap-3">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Rejeitar
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Rejeitar Receita</DialogTitle>
                                </DialogHeader>
                                <div className="py-4">
                                  <label className="text-sm font-medium mb-2 block">Motivo da rejeição:</label>
                                  <Textarea 
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    placeholder="Ex: Receita ilegível, data vencida, nome do paciente não confere..."
                                  />
                                </div>
                                <DialogFooter>
                                  <Button variant="destructive" onClick={() => handleRejectPrescription(prescription.id)}>
                                    Confirmar Rejeição
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>

                            <Button 
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApprovePrescription(prescription.id)}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Aprovar Receita
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="text-center py-12">
              <p className="text-gray-500">Funcionalidade de separação de pedidos em desenvolvimento...</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Full Screen Image Modal */}
      {selectedPrescription && (
        <Dialog open={!!selectedPrescription} onOpenChange={(open) => !open && setSelectedPrescription(null)}>
          <DialogContent className="max-w-4xl h-[90vh]">
            <DialogHeader>
              <DialogTitle>Visualização da Receita</DialogTitle>
            </DialogHeader>
            <div className="flex-1 h-full overflow-hidden bg-black rounded-lg flex items-center justify-center">
              <img 
                src={selectedPrescription.prescription_image_url} 
                alt="Receita Full" 
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function Package({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22v-9"/></svg>;
}