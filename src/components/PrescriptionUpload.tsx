import { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractPrescriptionData, validatePrescriptionFormat } from "@/lib/ocr";
import type { PrescriptionOCRResult } from "@/lib/ocr";
import { motion, AnimatePresence } from "framer-motion";

interface PrescriptionUploadProps {
  onUploadComplete: (data: {
    imageUrl: string;
    extractedText: string;
    extractedData: PrescriptionOCRResult["data"];
    patientName: string;
    patientCpf?: string;
  }) => void;
  onCancel?: () => void;
}

export function PrescriptionUpload({ onUploadComplete, onCancel }: PrescriptionUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<PrescriptionOCRResult | null>(null);
  const [validation, setValidation] = useState<ReturnType<typeof validatePrescriptionFormat> | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientCpf, setPatientCpf] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Por favor, selecione uma imagem válida (JPG, PNG, etc.)");
      return;
    }

    setFile(selectedFile);

    // Criar preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);

    // Processar OCR
    setIsProcessing(true);
    try {
      const result = await extractPrescriptionData(selectedFile);
      setOcrResult(result);
      
      const validationResult = validatePrescriptionFormat(result.data);
      setValidation(validationResult);

      // Pré-preencher nome do paciente se extraído
      if (result.data.patient_name) {
        setPatientName(result.data.patient_name);
      }
    } catch (error) {
      console.error("Erro ao processar OCR:", error);
      alert("Erro ao processar a imagem. Por favor, tente novamente.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = () => {
    if (!file || !preview || !ocrResult || !patientName.trim()) {
      alert("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    onUploadComplete({
      imageUrl: preview,
      extractedText: ocrResult.text,
      extractedData: ocrResult.data,
      patientName: patientName.trim(),
      patientCpf: patientCpf.trim() || undefined
    });
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setOcrResult(null);
    setValidation(null);
    setPatientName("");
    setPatientCpf("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-6 w-6" />
          Upload de Receita Médica
        </CardTitle>
        <CardDescription>
          Envie uma foto ou scan da sua receita. Vamos extrair as informações automaticamente.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!preview ? (
          <div className="space-y-4">
            <div
              className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-12 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium mb-2">
                Clique para fazer upload da receita
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Formatos aceitos: JPG, PNG, PDF (máx. 10MB)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const selectedFile = e.target.files?.[0];
                  if (selectedFile) handleFileSelect(selectedFile);
                }}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
              <span className="text-sm text-gray-500">ou</span>
              <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                // Trigger camera on mobile
                if (fileInputRef.current) {
                  fileInputRef.current.setAttribute("capture", "environment");
                  fileInputRef.current.click();
                }
              }}
            >
              <Camera className="h-4 w-4 mr-2" />
              Tirar Foto da Receita
            </Button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Preview da Imagem */}
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview da receita"
                  className="w-full h-auto max-h-96 object-contain rounded-lg border"
                />
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute top-2 right-2"
                  onClick={handleReset}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Status do Processamento */}
              {isProcessing && (
                <Alert>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <AlertDescription>
                    Processando receita com OCR... Isso pode levar alguns segundos.
                  </AlertDescription>
                </Alert>
              )}

              {/* Resultado do OCR */}
              {ocrResult && validation && (
                <div className="space-y-4">
                  {/* Status de Validação */}
                  <Alert variant={validation.isValid ? "default" : "destructive"}>
                    {validation.isValid ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    <AlertDescription>
                      {validation.isValid ? (
                        <span className="text-green-600 font-medium">
                          Receita validada com sucesso!
                        </span>
                      ) : (
                        <div>
                          <p className="font-medium mb-2">Problemas encontrados:</p>
                          <ul className="list-disc list-inside space-y-1">
                            {validation.errors.map((error, idx) => (
                              <li key={idx}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>

                  {/* Avisos */}
                  {validation.warnings.length > 0 && (
                    <Alert>
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <AlertDescription>
                        <p className="font-medium mb-2">Avisos:</p>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {validation.warnings.map((warning, idx) => (
                            <li key={idx}>{warning}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Informações Extraídas */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-sm text-gray-700 dark:text-gray-300">
                      Informações Extraídas:
                    </p>
                    
                    {ocrResult.data.doctor_name && (
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Médico</Badge>
                        <span className="text-sm">{ocrResult.data.doctor_name}</span>
                      </div>
                    )}

                    {ocrResult.data.crm && (
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">CRM</Badge>
                        <span className="text-sm">{ocrResult.data.crm}</span>
                      </div>
                    )}

                    {ocrResult.data.date && (
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Data</Badge>
                        <span className="text-sm">
                          {new Date(ocrResult.data.date).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    )}

                    {ocrResult.data.medications && ocrResult.data.medications.length > 0 && (
                      <div>
                        <Badge variant="secondary" className="mb-2">Medicamentos</Badge>
                        <ul className="list-disc list-inside space-y-1 text-sm ml-4">
                          {ocrResult.data.medications.map((med, idx) => (
                            <li key={idx}>
                              {med.name}
                              {med.dosage && ` - ${med.dosage}`}
                              {med.quantity && ` (${med.quantity}x)`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-2 border-t">
                      <p className="text-xs text-gray-500">
                        Confiança do OCR: {Math.round(ocrResult.confidence)}%
                      </p>
                    </div>
                  </div>

                  {/* Formulário de Confirmação */}
                  <div className="space-y-4 pt-4 border-t">
                    <div className="space-y-2">
                      <Label htmlFor="patientName">Nome do Paciente *</Label>
                      <Input
                        id="patientName"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Nome completo do paciente"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="patientCpf">CPF do Paciente (opcional)</Label>
                      <Input
                        id="patientCpf"
                        value={patientCpf}
                        onChange={(e) => setPatientCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        maxLength={14}
                      />
                    </div>
                  </div>

                  {/* Botões de Ação */}
                  <div className="flex gap-3">
                    <Button
                      onClick={handleSubmit}
                      disabled={!validation.isValid || !patientName.trim()}
                      className="flex-1"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Confirmar e Enviar
                    </Button>
                    <Button variant="outline" onClick={handleReset}>
                      <X className="h-4 w-4 mr-2" />
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}