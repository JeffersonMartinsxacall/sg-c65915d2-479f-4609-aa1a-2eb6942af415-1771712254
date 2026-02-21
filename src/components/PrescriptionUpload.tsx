import { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { pharmacyService } from "@/services/pharmacyService";
import { crmValidationService } from "@/services/crmValidationService";
import { motion, AnimatePresence } from "framer-motion";
import Tesseract from 'tesseract.js';

interface PrescriptionUploadProps {
  onUploadSuccess: (data: any) => void;
}

export function PrescriptionUpload({ onUploadSuccess }: PrescriptionUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "Arquivo muito grande",
          description: "Por favor, envie uma imagem de até 5MB.",
          variant: "destructive"
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setProgress(10);

    try {
      // 1. OCR Processing with Tesseract.js
      const result = await Tesseract.recognize(
        selectedImage,
        'por', // Portuguese language
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setProgress(30 + (m.progress * 40)); // Map 0-100 to 30-70%
            }
          }
        }
      );

      setProgress(80);
      const extractedText = result.data.text;

      // 2. Extração inteligente de dados (Regex simples por enquanto)
      const extractedData = extractDataFromText(extractedText);

      // 2.1 Validação de CRM
      let crmValidation = null;
      if (extractedData.crm) {
        crmValidation = await crmValidationService.validateCrm(extractedData.crm);
        
        if (!crmValidation.isValid) {
           toast({
             title: "Atenção ao CRM",
             description: crmValidation.issues[0] || "CRM parece inválido, farmacêutico irá conferir.",
             variant: "destructive"
           });
        } else if (crmValidation.confidence === 'high') {
           toast({
             title: "Médico Verificado",
             description: `CRM ${crmValidation.formatted} validado com sucesso.`,
             className: "bg-green-50 border-green-200 text-green-800"
           });
        }
      }

      // 3. Upload to Supabase
      const prescription = await pharmacyService.uploadPrescription({
        imageUrl: selectedImage,
        patientName: extractedData.patientName || "Paciente não identificado",
        patientCpf: extractedData.cpf,
        extractedText: extractedText,
        extractedData: {
          doctor_name: extractedData.doctorName,
          crm: extractedData.crm,
          crm_validation: crmValidation, // Salvando validação junto
          date: extractedData.date,
          medications: extractedData.medications
        }
      });

      // 4. Processar matching de medicamentos
      setProgress(90);
      await pharmacyService.processPrescriptionWithMatching(prescription.id);

      setProgress(100);
      toast({
        title: "Receita processada!",
        description: "Identificamos os dados e enviamos para análise.",
      });

      onUploadSuccess(prescription);

    } catch (error) {
      console.error("OCR Error:", error);
      toast({
        title: "Erro no processamento",
        description: "Não foi possível ler a receita. Tente uma imagem mais clara.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Função auxiliar de extração (Regex básico)
  const extractDataFromText = (text: string) => {
    // Tenta encontrar padrões comuns
    const crmMatch = text.match(/CRM[:\s]*([\d\/\-]+)/i);
    const dateMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
    const doctorMatch = text.match(/(Dr\.|Dra\.)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)/);
    
    // Tenta identificar medicamentos (linhas que contêm mg, g, ml, comprimidos)
    const lines = text.split('\n');
    const medicationLines = lines.filter(line => 
      /(\d+\s*(mg|g|ml|cp|comprimido|capsula))/i.test(line) && line.length > 5
    );

    const medications = medicationLines.map(line => ({
      name: line.trim(),
      quantity: 1
    }));

    return {
      crm: crmMatch ? crmMatch[1] : undefined,
      date: dateMatch ? dateMatch[1] : undefined,
      doctorName: doctorMatch ? doctorMatch[0] : undefined,
      patientName: "", // Difícil extrair sem contexto posicional
      cpf: "",
      medications
    };
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        {!selectedImage ? (
          <div 
            className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileSelect}
            />
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Clique para enviar a receita
            </h3>
            <p className="text-sm text-gray-500">
              Suporta JPG, PNG (máx 5MB)
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative rounded-lg overflow-hidden bg-gray-100 h-64 flex items-center justify-center group">
              <img 
                src={selectedImage} 
                alt="Preview" 
                className="h-full w-full object-contain"
              />
              {!isProcessing && (
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {isProcessing ? (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Processando receita com IA...</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-gray-400 text-center">
                  Isso pode levar alguns segundos. Estamos lendo os dados da imagem.
                </p>
              </div>
            ) : (
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedImage(null)}
                  className="flex-1"
                >
                  Trocar Imagem
                </Button>
                <Button 
                  onClick={processImage}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Processar Receita
                </Button>
              </div>
            )}

            <AnimatePresence>
              {!isProcessing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="bg-blue-50 p-4 rounded-lg flex gap-3 text-sm text-blue-800"
                >
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p>
                    Certifique-se que a imagem está nítida e bem iluminada. 
                    Nossa IA tentará identificar o médico e os medicamentos automaticamente.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
}