// Biblioteca para OCR de receitas médicas usando Tesseract.js
// Esta função será chamada no frontend para processar imagens de receitas

export interface PrescriptionOCRResult {
  text: string;
  data: {
    doctor_name?: string;
    crm?: string;
    date?: string;
    medications?: Array<{
      name: string;
      dosage?: string;
      quantity?: string;
    }>;
    patient_name?: string;
  };
  confidence: number;
}

export async function extractPrescriptionData(
  imageFile: File
): Promise<PrescriptionOCRResult> {
  // Importação dinâmica do Tesseract.js (apenas no cliente)
  const Tesseract = await import("tesseract.js");

  const worker = await Tesseract.createWorker("por");
  
  const { data } = await worker.recognize(imageFile);
  const text = data.text;
  const confidence = data.confidence;

  await worker.terminate();

  // Extrair informações estruturadas do texto
  const extractedData = parseRecipeText(text);

  return {
    text,
    data: extractedData,
    confidence
  };
}

function parseRecipeText(text: string): PrescriptionOCRResult["data"] {
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  
  const data: PrescriptionOCRResult["data"] = {
    medications: []
  };

  // Padrões de regex para extrair informações
  const crmPattern = /CRM[:\s]*(\d{4,6})/i;
  const datePattern = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/;
  
  // Palavras-chave comuns em receitas
  const doctorKeywords = ["Dr.", "Dra.", "Médico", "Médica"];
  const medicationKeywords = ["mg", "ml", "comprimido", "cápsula", "gotas", "dose"];

  for (const line of lines) {
    // Extrair CRM
    const crmMatch = line.match(crmPattern);
    if (crmMatch && !data.crm) {
      data.crm = crmMatch[1];
    }

    // Extrair data
    const dateMatch = line.match(datePattern);
    if (dateMatch && !data.date) {
      const [, day, month, year] = dateMatch;
      const fullYear = year.length === 2 ? `20${year}` : year;
      data.date = `${fullYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }

    // Extrair nome do médico (linha que contém Dr./Dra. e não contém números)
    if (!data.doctor_name && doctorKeywords.some(kw => line.includes(kw))) {
      const cleanName = line
        .replace(/CRM[:\s]*\d+/gi, "")
        .replace(/[0-9]/g, "")
        .trim();
      if (cleanName.length > 3) {
        data.doctor_name = cleanName;
      }
    }

    // Extrair medicamentos (linhas com palavras-chave de medicação)
    if (medicationKeywords.some(kw => line.toLowerCase().includes(kw))) {
      // Tentar extrair nome e dosagem
      const parts = line.split(/[\s-]+/);
      const name = parts.slice(0, -1).join(" ").trim();
      const dosage = parts[parts.length - 1];

      if (name && name.length > 2) {
        data.medications?.push({
          name,
          dosage: dosage || undefined,
          quantity: "1" // Padrão
        });
      }
    }
  }

  return data;
}

export function validatePrescriptionFormat(extractedData: PrescriptionOCRResult["data"]): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validar campos obrigatórios
  if (!extractedData.doctor_name) {
    errors.push("Nome do médico não encontrado na receita");
  }

  if (!extractedData.crm) {
    warnings.push("CRM não encontrado ou ilegível");
  }

  if (!extractedData.date) {
    errors.push("Data da receita não encontrada");
  } else {
    // Validar se está dentro da validade (30 dias)
    const prescriptionDate = new Date(extractedData.date);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - prescriptionDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays > 30) {
      errors.push("Receita expirada (validade máxima de 30 dias)");
    } else if (diffDays > 25) {
      warnings.push("Receita próxima do vencimento");
    } else if (diffDays < 0) {
      errors.push("Data da receita está no futuro");
    }
  }

  if (!extractedData.medications || extractedData.medications.length === 0) {
    errors.push("Nenhum medicamento identificado na receita");
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}