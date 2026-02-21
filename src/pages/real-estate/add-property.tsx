import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { realEstateService } from "@/services/realEstateService";
import { useToast } from "@/hooks/use-toast";
import { 
  Home, Upload, X, Plus, AlertCircle, 
  PawPrint, Shield, FileText, DollarSign,
  MapPin, Bed, Bath, Car, ArrowLeft, Check
} from "lucide-react";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

type PropertyType = Database["public"]["Enums"]["property_type"];
type GuaranteeType = Database["public"]["Enums"]["guarantee_type"];

export default function AddPropertyPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  
  // Dados básicos
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType>("apartment");
  const [address, setAddress] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  
  // Modalidades
  const [isForSale, setIsForSale] = useState(true);
  const [isForRent, setIsForRent] = useState(false);
  const [isForDailyRent, setIsForDailyRent] = useState(false);
  
  // Preços
  const [salePrice, setSalePrice] = useState("");
  const [rentPrice, setRentPrice] = useState("");
  const [dailyPrice, setDailyPrice] = useState("");
  const [condominiumFee, setCondominiumFee] = useState("");
  const [iptu, setIptu] = useState("");
  
  // Características
  const [bedrooms, setBedrooms] = useState("0");
  const [bathrooms, setBathrooms] = useState("0");
  const [garageSpaces, setGarageSpaces] = useState("0");
  const [area, setArea] = useState("");
  const [floorNumber, setFloorNumber] = useState("");
  
  // 🐕 DIFERENCIAL: Pet
  const [acceptsPets, setAcceptsPets] = useState(false);
  const [petDetails, setPetDetails] = useState("");
  
  // Mobília
  const [isFurnished, setIsFurnished] = useState(false);
  const [furnishedDetails, setFurnishedDetails] = useState("");
  
  // Condomínio
  const [isInCondominium, setIsInCondominium] = useState(false);
  const [condominiumName, setCondominiumName] = useState("");
  
  // 🏆 DIFERENCIAL: Garantias Aceitas
  const [acceptedGuarantees, setAcceptedGuarantees] = useState<GuaranteeType[]>([]);
  const guaranteeOptions: { value: GuaranteeType; label: string }[] = [
    { value: "guarantor", label: "Fiador" },
    { value: "insurance", label: "Seguro Fiança" },
    { value: "deposit", label: "Caução" },
    { value: "credit_card", label: "Cartão de Crédito" },
    { value: "capitalization", label: "Título de Capitalização" },
    { value: "advance_payment", label: "Pagamento Antecipado" }
  ];
  
  // 🏆 DIFERENCIAL: Requisitos
  const [minimumIncomeMultiplier, setMinimumIncomeMultiplier] = useState("");
  const [minimumCreditScore, setMinimumCreditScore] = useState("");
  const [requiredDocuments, setRequiredDocuments] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  
  // Amenidades
  const [amenities, setAmenities] = useState<string[]>([]);
  const amenitiesOptions = [
    "pool", "gym", "playground", "party_room", "sports_court",
    "sauna", "barbecue", "garden", "elevator", "security_24h",
    "concierge", "bike_rack", "coworking", "pet_area", "playroom"
  ];
  
  const amenitiesLabels: Record<string, string> = {
    pool: "Piscina",
    gym: "Academia",
    playground: "Playground",
    party_room: "Salão de Festas",
    sports_court: "Quadra Esportiva",
    sauna: "Sauna",
    barbecue: "Churrasqueira",
    garden: "Jardim",
    elevator: "Elevador",
    security_24h: "Segurança 24h",
    concierge: "Portaria",
    bike_rack: "Bicicletário",
    coworking: "Coworking",
    pet_area: "Pet Place",
    playroom: "Brinquedoteca"
  };
  
  // Imagens
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  
  // Validação de CRECI
  const [creci, setCreci] = useState("");
  const [creciUf, setCreciUf] = useState("");
  const [creciValid, setCreciValid] = useState<boolean | null>(null);

  const validateCreci = async () => {
    if (!creci || !creciUf) return;
    
    const isValid = await realEstateService.validateCRECIFormat(creci, creciUf);
    setCreciValid(isValid);
    
    if (isValid) {
      toast({ title: "✅ CRECI Válido!" });
    } else {
      toast({ 
        title: "⚠️ CRECI Inválido", 
        description: "Verifique o formato (ex: 12345-F/SP)",
        variant: "destructive"
      });
    }
  };

  const addImageUrl = () => {
    if (newImageUrl.trim()) {
      setImageUrls([...imageUrls, newImageUrl.trim()]);
      setNewImageUrl("");
    }
  };

  const removeImageUrl = (index: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // Validações
    if (!title || !address || !neighborhood) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha título, endereço e bairro",
        variant: "destructive"
      });
      return;
    }

    if (!isForSale && !isForRent && !isForDailyRent) {
      toast({
        title: "Modalidade obrigatória",
        description: "Selecione ao menos uma modalidade (Venda/Aluguel/Diária)",
        variant: "destructive"
      });
      return;
    }

    if (isForSale && !salePrice) {
      toast({
        title: "Preço de venda obrigatório",
        variant: "destructive"
      });
      return;
    }

    if (isForRent && !rentPrice) {
      toast({
        title: "Preço de aluguel obrigatório",
        variant: "destructive"
      });
      return;
    }

    if (isForDailyRent && !dailyPrice) {
      toast({
        title: "Preço de diária obrigatório",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Erro de autenticação",
          description: "Você precisa estar logado para cadastrar um imóvel.",
          variant: "destructive"
        });
        return;
      }

      const propertyData = {
        city_id: "1", // TODO: pegar do contexto
        owner_id: user.id,
        agency_id: null, // TODO: pegar da sessão
        title,
        description,
        property_type: propertyType,
        address,
        zip_code: zipCode || null,
        neighborhood,
        is_for_sale: isForSale,
        is_for_rent: isForRent,
        is_for_daily_rent: isForDailyRent,
        sale_price: isForSale ? parseFloat(salePrice) : null,
        rent_price_monthly: isForRent ? parseFloat(rentPrice) : null,
        rent_price_daily: isForDailyRent ? parseFloat(dailyPrice) : null,
        condominium_fee: condominiumFee ? parseFloat(condominiumFee) : null,
        iptu_monthly: iptu ? parseFloat(iptu) : null,
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        garage_spaces: parseInt(garageSpaces),
        area_sqm: area ? parseFloat(area) : null,
        floor_number: floorNumber ? parseInt(floorNumber) : null,
        accepts_pets: acceptsPets,
        pet_details: petDetails || null,
        is_furnished: isFurnished,
        furnished_details: furnishedDetails || null,
        is_in_condominium: isInCondominium,
        condominium_name: condominiumName || null,
        accepted_guarantees: acceptedGuarantees.length > 0 ? acceptedGuarantees : null,
        minimum_income_multiplier: minimumIncomeMultiplier ? parseFloat(minimumIncomeMultiplier) : null,
        minimum_credit_score: minimumCreditScore ? parseInt(minimumCreditScore) : null,
        required_documents: requiredDocuments ? requiredDocuments.split('\n').filter(doc => doc.trim().length > 0) : null,
        additional_requirements: additionalRequirements || null,
        amenities: amenities.length > 0 ? amenities : null,
        image_urls: imageUrls.length > 0 ? imageUrls : null,
        is_available: true
      };

      const property = await realEstateService.createProperty(propertyData);

      if (property) {
        toast({ 
          title: "🎉 Imóvel cadastrado com sucesso!",
          description: "Seu imóvel já está disponível para visualização."
        });
        router.push("/real-estate/agency-dashboard");
      } else {
        throw new Error("Erro ao criar imóvel");
      }
    } catch (error) {
      console.error("Erro ao cadastrar imóvel:", error);
      toast({
        title: "Erro ao cadastrar",
        description: "Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">📋 Informações Básicas</h3>
        
        <div className="space-y-4">
          <div>
            <Label>Título do Anúncio *</Label>
            <Input
              placeholder="Ex: Apartamento 3 quartos com vista para o mar"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
            <p className="text-xs text-gray-500 mt-1">{title.length}/200 caracteres</p>
          </div>

          <div>
            <Label>Descrição</Label>
            <Textarea
              placeholder="Descreva os detalhes do imóvel, diferenciais, localização..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              maxLength={2000}
            />
            <p className="text-xs text-gray-500 mt-1">{description.length}/2000 caracteres</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Tipo de Imóvel *</Label>
              <Select value={propertyType} onValueChange={(v) => setPropertyType(v as PropertyType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="house">🏠 Casa</SelectItem>
                  <SelectItem value="apartment">🏢 Apartamento</SelectItem>
                  <SelectItem value="condo">🏘️ Condomínio</SelectItem>
                  <SelectItem value="commercial">🏪 Comercial</SelectItem>
                  <SelectItem value="land">🌳 Terreno</SelectItem>
                  <SelectItem value="farm">🏖️ Chácara/Sítio</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>CEP</Label>
              <Input
                placeholder="00000-000"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                maxLength={9}
              />
            </div>
          </div>

          <div>
            <Label>Endereço Completo *</Label>
            <Input
              placeholder="Rua, Número, Complemento"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div>
            <Label>Bairro *</Label>
            <Input
              placeholder="Nome do bairro"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">💰 Modalidades e Preços</h3>
        
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <Label className="text-lg mb-3 block">Modalidades Disponíveis</Label>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="sale"
                  checked={isForSale}
                  onCheckedChange={(checked) => setIsForSale(checked as boolean)}
                />
                <Label htmlFor="sale" className="cursor-pointer">
                  💰 Venda
                </Label>
              </div>

              {isForSale && (
                <div className="ml-8">
                  <Label>Preço de Venda (R$) *</Label>
                  <Input
                    type="number"
                    placeholder="Ex: 450000"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rent"
                  checked={isForRent}
                  onCheckedChange={(checked) => setIsForRent(checked as boolean)}
                />
                <Label htmlFor="rent" className="cursor-pointer">
                  🔑 Aluguel Mensal
                </Label>
              </div>

              {isForRent && (
                <div className="ml-8 space-y-3">
                  <div>
                    <Label>Aluguel Mensal (R$) *</Label>
                    <Input
                      type="number"
                      placeholder="Ex: 2500"
                      value={rentPrice}
                      onChange={(e) => setRentPrice(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <Label>Condomínio (R$)</Label>
                    <Input
                      type="number"
                      placeholder="Ex: 450"
                      value={condominiumFee}
                      onChange={(e) => setCondominiumFee(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <Label>IPTU Mensal (R$)</Label>
                    <Input
                      type="number"
                      placeholder="Ex: 180"
                      value={iptu}
                      onChange={(e) => setIptu(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="daily"
                  checked={isForDailyRent}
                  onCheckedChange={(checked) => setIsForDailyRent(checked as boolean)}
                />
                <Label htmlFor="daily" className="cursor-pointer">
                  🏖️ Aluguel por Diária (Airbnb style)
                </Label>
              </div>

              {isForDailyRent && (
                <div className="ml-8">
                  <Label>Valor da Diária (R$) *</Label>
                  <Input
                    type="number"
                    placeholder="Ex: 350"
                    value={dailyPrice}
                    onChange={(e) => setDailyPrice(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">🏠 Características</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Quartos</Label>
            <Select value={bedrooms} onValueChange={setBedrooms}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5, 6].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    <div className="flex items-center gap-2">
                      <Bed className="w-4 h-4" />
                      {num === 0 ? "Nenhum" : num}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Banheiros</Label>
            <Select value={bathrooms} onValueChange={setBathrooms}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    <div className="flex items-center gap-2">
                      <Bath className="w-4 h-4" />
                      {num === 0 ? "Nenhum" : num}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Vagas de Garagem</Label>
            <Select value={garageSpaces} onValueChange={setGarageSpaces}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5, 6].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    <div className="flex items-center gap-2">
                      <Car className="w-4 h-4" />
                      {num === 0 ? "Nenhuma" : num}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Área (m²)</Label>
            <Input
              type="number"
              placeholder="Ex: 85"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
          </div>

          <div>
            <Label>Andar (se apartamento)</Label>
            <Input
              type="number"
              placeholder="Ex: 5"
              value={floorNumber}
              onChange={(e) => setFloorNumber(e.target.value)}
            />
          </div>
        </div>

        {/* 🐕 DIFERENCIAL: Pet-Friendly */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Checkbox
              id="pets"
              checked={acceptsPets}
              onCheckedChange={(checked) => setAcceptsPets(checked as boolean)}
            />
            <Label htmlFor="pets" className="flex items-center gap-2 cursor-pointer text-lg">
              <PawPrint className="w-5 h-5 text-blue-600" />
              🐕 Aceita Pet
            </Label>
          </div>
          
          {acceptsPets && (
            <div>
              <Label>Detalhes sobre Pet</Label>
              <Textarea
                placeholder="Ex: Aceita cães de pequeno porte, máximo 2 pets, etc."
                value={petDetails}
                onChange={(e) => setPetDetails(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>

        {/* Mobiliado */}
        <div className="mt-4 bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Checkbox
              id="furnished"
              checked={isFurnished}
              onCheckedChange={(checked) => setIsFurnished(checked as boolean)}
            />
            <Label htmlFor="furnished" className="cursor-pointer text-lg">
              🛋️ Mobiliado
            </Label>
          </div>
          
          {isFurnished && (
            <div>
              <Label>Detalhes da Mobília</Label>
              <Textarea
                placeholder="Ex: Cama, guarda-roupa, sofá, geladeira, fogão..."
                value={furnishedDetails}
                onChange={(e) => setFurnishedDetails(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>

        {/* Condomínio */}
        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Checkbox
              id="condo"
              checked={isInCondominium}
              onCheckedChange={(checked) => setIsInCondominium(checked as boolean)}
            />
            <Label htmlFor="condo" className="cursor-pointer text-lg">
              🏘️ Fica em Condomínio
            </Label>
          </div>
          
          {isInCondominium && (
            <div>
              <Label>Nome do Condomínio</Label>
              <Input
                placeholder="Ex: Residencial Parque das Flores"
                value={condominiumName}
                onChange={(e) => setCondominiumName(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Shield className="w-6 h-6 text-green-600" />
          🏆 Requisitos e Garantias (DIFERENCIAL)
        </h3>
        
        {/* Garantias Aceitas */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <Label className="text-lg mb-3 block">Garantias Aceitas para Aluguel</Label>
          <p className="text-sm text-gray-600 mb-4">
            Selecione quais garantias você aceita (isso facilita para o locatário!)
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {guaranteeOptions.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <Checkbox
                  id={option.value}
                  checked={acceptedGuarantees.includes(option.value)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setAcceptedGuarantees([...acceptedGuarantees, option.value]);
                    } else {
                      setAcceptedGuarantees(acceptedGuarantees.filter((g) => g !== option.value));
                    }
                  }}
                />
                <Label htmlFor={option.value} className="cursor-pointer">
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
          
          {acceptedGuarantees.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {acceptedGuarantees.map((guarantee) => (
                <Badge key={guarantee} className="bg-green-600">
                  {guaranteeOptions.find((g) => g.value === guarantee)?.label}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Requisitos */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <Label className="text-lg mb-3 block">Requisitos de Entrada</Label>
          
          <div className="space-y-4">
            <div>
              <Label>Renda Mínima (múltiplo do aluguel)</Label>
              <Input
                type="number"
                placeholder="Ex: 3 (significa 3x o valor do aluguel)"
                value={minimumIncomeMultiplier}
                onChange={(e) => setMinimumIncomeMultiplier(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">
                Se aluguel for R$ 2.000 e você colocar 3, o locatário precisa ter renda de R$ 6.000
              </p>
            </div>

            <div>
              <Label>Score Mínimo de Crédito</Label>
              <Input
                type="number"
                placeholder="Ex: 600 (Serasa/SPC)"
                value={minimumCreditScore}
                onChange={(e) => setMinimumCreditScore(e.target.value)}
              />
            </div>

            <div>
              <Label>Documentos Necessários</Label>
              <Textarea
                placeholder="Ex: RG, CPF, Comprovante de Renda (últimos 3 meses), Comprovante de Residência..."
                value={requiredDocuments}
                onChange={(e) => setRequiredDocuments(e.target.value)}
                rows={4}
              />
            </div>

            <div>
              <Label>Requisitos Adicionais</Label>
              <Textarea
                placeholder="Ex: Sem restrições no SPC/Serasa, Entrevista com proprietário, etc."
                value={additionalRequirements}
                onChange={(e) => setAdditionalRequirements(e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">🎯 Amenidades do Imóvel/Condomínio</h3>
        
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <Label className="text-lg mb-3 block">Selecione as amenidades disponíveis</Label>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {amenitiesOptions.map((amenity) => (
              <div key={amenity} className="flex items-center space-x-2">
                <Checkbox
                  id={amenity}
                  checked={amenities.includes(amenity)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setAmenities([...amenities, amenity]);
                    } else {
                      setAmenities(amenities.filter((a) => a !== amenity));
                    }
                  }}
                />
                <Label htmlFor={amenity} className="text-sm cursor-pointer">
                  {amenitiesLabels[amenity]}
                </Label>
              </div>
            ))}
          </div>
          
          {amenities.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <p className="text-sm font-medium text-gray-700 w-full">Amenidades Selecionadas:</p>
              {amenities.map((amenity) => (
                <Badge key={amenity} variant="outline">
                  {amenitiesLabels[amenity]}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep6 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Upload className="w-6 h-6 text-blue-600" />
          📸 Fotos do Imóvel
        </h3>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <Label className="text-lg mb-3 block">URLs das Imagens</Label>
          <p className="text-sm text-gray-600 mb-4">
            Adicione URLs de imagens hospedadas (ex: Imgur, Google Drive, etc.)
          </p>
          
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="https://exemplo.com/imagem.jpg"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
            />
            <Button onClick={addImageUrl} type="button">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar
            </Button>
          </div>

          {imageUrls.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">{imageUrls.length} imagens adicionadas:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {imageUrls.map((url, index) => (
                  <div key={index} className="bg-white border rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="w-16 h-16 object-cover rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://via.placeholder.com/64?text=Error";
                        }}
                      />
                      <span className="text-xs text-gray-600 truncate">{url}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeImageUrl(index)}
                    >
                      <X className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const steps = [
    { number: 1, title: "Informações Básicas", render: renderStep1 },
    { number: 2, title: "Modalidades e Preços", render: renderStep2 },
    { number: 3, title: "Características", render: renderStep3 },
    { number: 4, title: "Requisitos e Garantias", render: renderStep4 },
    { number: 5, title: "Amenidades", render: renderStep5 },
    { number: 6, title: "Fotos", render: renderStep6 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />
      
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Cabeçalho */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              ➕ Adicionar Imóvel
            </h1>
            <p className="text-gray-600">
              Preencha os dados do imóvel - todos os diferenciais que facilitam a vida!
            </p>
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((s, index) => (
              <div key={s.number} className="flex items-center flex-1">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    step >= s.number
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white border-gray-300 text-gray-400"
                  }`}
                >
                  {step > s.number ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="font-bold">{s.number}</span>
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      step > s.number ? "bg-blue-600" : "bg-gray-300"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-700">
              Etapa {step} de {steps.length}: {steps[step - 1].title}
            </p>
          </div>
        </div>

        {/* Formulário */}
        <Card>
          <CardContent className="p-6">
            {steps[step - 1].render()}
            
            {/* Botões de Navegação */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => setStep(Math.max(1, step - 1))}
                disabled={step === 1}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>
              
              {step < steps.length ? (
                <Button onClick={() => setStep(Math.min(steps.length, step + 1))}>
                  Próximo
                  <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  {loading ? "Cadastrando..." : "Finalizar Cadastro"}
                  <Check className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}