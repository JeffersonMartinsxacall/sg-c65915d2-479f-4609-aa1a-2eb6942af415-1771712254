import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { vehicleService } from "@/services/vehicleService";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Upload, Info, CheckCircle2 } from "lucide-react";

export default function SellVehiclePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  // Data Sources
  const [brands, setBrands] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [fipePrice, setFipePrice] = useState<any>(null);

  // Form Data
  const [formData, setFormData] = useState({
    brandId: "",
    modelId: "",
    versionId: "",
    yearManufacture: new Date().getFullYear(),
    yearModel: new Date().getFullYear(),
    mileage: "",
    listingType: "sale", // sale, rent, both
    salePrice: "",
    rentPrice: "",
    color: "",
    fuelType: "",
    transmission: "",
    plate: "",
    description: "",
    features: [] as string[],
    images: [] as string[]
  });

  useEffect(() => {
    checkAuth();
    loadBrands();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({ title: "Login necessário", description: "Faça login para anunciar seu veículo." });
      router.push("/login?redirect=/vehicles/sell");
    }
  };

  const loadBrands = async () => {
    const data = await vehicleService.brands.getAll();
    setBrands(data);
  };

  const handleBrandChange = async (brandId: string) => {
    setFormData(prev => ({ ...prev, brandId, modelId: "", versionId: "" }));
    const data = await vehicleService.brands.getModels(brandId);
    setModels(data);
  };

  const handleModelChange = async (modelId: string) => {
    setFormData(prev => ({ ...prev, modelId, versionId: "" }));
    const data = await vehicleService.brands.getVersions(modelId);
    setVersions(data);
  };

  const handleVersionChange = async (versionId: string) => {
    setFormData(prev => ({ ...prev, versionId }));
    // Tentar buscar preço Fipe
    if (formData.brandId && formData.modelId && formData.yearModel) {
      fetchFipePrice(formData.brandId, formData.modelId, formData.yearModel, versionId);
    }
  };

  const fetchFipePrice = async (brandId: string, modelId: string, year: number, versionId?: string) => {
    try {
      const price = await vehicleService.fipe.getFipePrice(brandId, modelId, year);
      setFipePrice(price);
    } catch (error) {
      console.error("Erro ao buscar Fipe:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      await vehicleService.listings.create({
        ownerId: user.id,
        brandId: formData.brandId,
        modelId: formData.modelId,
        versionId: formData.versionId,
        yearManufacture: Number(formData.yearManufacture),
        yearModel: Number(formData.yearModel),
        listingType: formData.listingType as any,
        salePrice: formData.salePrice ? Number(formData.salePrice) : undefined,
        dailyRentPrice: formData.rentPrice ? Number(formData.rentPrice) : undefined,
        mileage: Number(formData.mileage),
        color: formData.color,
        fuelType: formData.fuelType,
        transmission: formData.transmission,
        licensePlate: formData.plate,
        description: formData.description,
        features: formData.features,
        images: formData.images,
        city: "São Paulo", // Pegar do perfil ou input
        state: "SP"
      });

      toast({
        title: "Anúncio criado!",
        description: "Seu veículo foi anunciado com sucesso.",
      });
      
      router.push("/vehicles/dashboard");
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro ao criar anúncio",
        description: "Verifique os dados e tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO title="Anunciar Veículo" description="Venda ou alugue seu veículo rápido" />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Anunciar Veículo</h1>
          <p className="text-gray-600 mb-8">Preencha os dados para criar seu anúncio gratuito</p>

          <Card>
            <CardHeader>
              <CardTitle>
                {step === 1 && "1. Dados do Veículo"}
                {step === 2 && "2. Detalhes e Fotos"}
                {step === 3 && "3. Preço e Condições"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Marca</Label>
                      <Select onValueChange={handleBrandChange} value={formData.brandId}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {brands.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Modelo</Label>
                      <Select onValueChange={handleModelChange} value={formData.modelId} disabled={!formData.brandId}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {models.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Versão</Label>
                    <Select onValueChange={handleVersionChange} value={formData.versionId} disabled={!formData.modelId}>
                      <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                      <SelectContent>
                        {versions.map(v => <SelectItem key={v.id} value={v.id}>{v.name} - {v.engine}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Ano Modelo</Label>
                      <Input 
                        type="number" 
                        value={formData.yearModel}
                        onChange={e => setFormData({...formData, yearModel: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>KM Rodados</Label>
                      <Input 
                        type="number" 
                        value={formData.mileage}
                        onChange={e => setFormData({...formData, mileage: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Placa (Final)</Label>
                      <Input 
                        maxLength={1}
                        placeholder="Ex: 9"
                        value={formData.plate}
                        onChange={e => setFormData({...formData, plate: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Cor</Label>
                      <Input 
                        value={formData.color}
                        onChange={e => setFormData({...formData, color: e.target.value})}
                      />
                    </div>
                  </div>

                  <Button className="w-full mt-4" onClick={() => setStep(2)}>
                    Próximo: Detalhes
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Combustível</Label>
                      <Select onValueChange={v => setFormData({...formData, fuelType: v})}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="flex">Flex</SelectItem>
                          <SelectItem value="gasoline">Gasolina</SelectItem>
                          <SelectItem value="diesel">Diesel</SelectItem>
                          <SelectItem value="electric">Elétrico</SelectItem>
                          <SelectItem value="hybrid">Híbrido</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Câmbio</Label>
                      <Select onValueChange={v => setFormData({...formData, transmission: v})}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">Manual</SelectItem>
                          <SelectItem value="automatic">Automático</SelectItem>
                          <SelectItem value="cvt">CVT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Textarea 
                      placeholder="Descreva os detalhes do veículo..."
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Fotos (URLs por enquanto)</Label>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center bg-slate-50">
                      <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">
                        Upload de imagens será implementado com Supabase Storage
                      </p>
                      <Input 
                        placeholder="Cole uma URL de imagem para teste"
                        className="mt-4"
                        onBlur={e => {
                          if(e.target.value) setFormData({...formData, images: [...formData.images, e.target.value]})
                        }}
                      />
                    </div>
                    {formData.images.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {formData.images.map((img, i) => (
                          <img key={i} src={img} className="w-16 h-16 object-cover rounded" />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" onClick={() => setStep(1)} className="w-1/3">Voltar</Button>
                    <Button onClick={() => setStep(3)} className="w-2/3">Próximo: Valores</Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  {fipePrice && (
                    <div className="bg-blue-50 p-4 rounded-lg flex items-center gap-3">
                      <Info className="text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">Preço Fipe Referência</p>
                        <p className="text-lg font-bold text-blue-700">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(fipePrice.price)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Tipo de Anúncio</Label>
                    <div className="flex gap-4">
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={formData.listingType === 'sale' || formData.listingType === 'both'}
                          onCheckedChange={(c) => {
                            if(c) setFormData({...formData, listingType: formData.listingType === 'rent' ? 'both' : 'sale'})
                            else setFormData({...formData, listingType: formData.listingType === 'both' ? 'rent' : ''})
                          }}
                        />
                        <Label>Venda</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={formData.listingType === 'rent' || formData.listingType === 'both'}
                          onCheckedChange={(c) => {
                            if(c) setFormData({...formData, listingType: formData.listingType === 'sale' ? 'both' : 'rent'})
                            else setFormData({...formData, listingType: formData.listingType === 'both' ? 'sale' : ''})
                          }}
                        />
                        <Label>Aluguel</Label>
                      </div>
                    </div>
                  </div>

                  {(formData.listingType === 'sale' || formData.listingType === 'both') && (
                    <div className="space-y-2">
                      <Label>Preço de Venda (R$)</Label>
                      <Input 
                        type="number"
                        value={formData.salePrice}
                        onChange={e => setFormData({...formData, salePrice: e.target.value})}
                      />
                    </div>
                  )}

                  {(formData.listingType === 'rent' || formData.listingType === 'both') && (
                    <div className="space-y-2">
                      <Label>Valor da Diária (R$)</Label>
                      <Input 
                        type="number"
                        value={formData.rentPrice}
                        onChange={e => setFormData({...formData, rentPrice: e.target.value})}
                      />
                    </div>
                  )}

                  <div className="flex gap-2 mt-6">
                    <Button variant="outline" onClick={() => setStep(2)} className="w-1/3">Voltar</Button>
                    <Button onClick={handleSubmit} disabled={loading} className="w-2/3">
                      {loading ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle2 className="mr-2" />}
                      Publicar Anúncio
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}