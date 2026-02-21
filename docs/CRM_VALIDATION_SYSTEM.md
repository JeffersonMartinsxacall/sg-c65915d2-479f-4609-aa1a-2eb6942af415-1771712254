# 🏥 Sistema de Validação de CRM - Documentação Completa

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Fluxos de Validação](#fluxos-de-validação)
4. [API Reference](#api-reference)
5. [Guia de Uso](#guia-de-uso)
6. [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

O Sistema de Validação de CRM é uma solução inteligente para verificar a autenticidade de receitas médicas através da validação do CRM (Conselho Regional de Medicina) do médico prescritor.

### **Características Principais:**

✅ **Validação Multi-Camada:**
- Validação de formato (Regex)
- Verificação de UF válida
- Cache de médicos confiáveis
- Score de confiança baseado em histórico

✅ **Sistema de Cache Inteligente:**
- Armazena médicos previamente verificados
- Score de confiança (0-100)
- Atualização automática após cada aprovação
- Histórico completo de validações

✅ **Integração com OCR:**
- Extração automática de CRM da receita
- Validação em tempo real durante upload
- Sugestões de correção para erros comuns

✅ **Interface Visual:**
- Badges coloridos por nível de confiança
- Link direto para Portal CFM
- Histórico de validações por médico
- Gerenciamento de médicos verificados

---

## 🏗️ Arquitetura

### **Tabelas do Banco de Dados:**

#### **1. `verified_doctors`**
Armazena médicos verificados com score de confiança.

```sql
CREATE TABLE verified_doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crm TEXT NOT NULL,                    -- Número do CRM (ex: "123456")
  uf TEXT NOT NULL,                     -- Estado (ex: "SP")
  full_name TEXT,                       -- Nome completo do médico
  specialties TEXT[],                   -- Lista de especialidades
  trust_score INTEGER DEFAULT 50,       -- Score de confiança (0-100)
  total_prescriptions INTEGER DEFAULT 0, -- Total de receitas aprovadas
  status TEXT DEFAULT 'active',         -- 'active' ou 'inactive'
  verified_by UUID,                     -- ID do farmacêutico que verificou
  verified_at TIMESTAMPTZ,              -- Data da primeira verificação
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(crm, uf)
);
```

**Índices:**
- `idx_verified_doctors_crm_uf` em (crm, uf)
- `idx_verified_doctors_trust_score` em (trust_score DESC)

#### **2. `crm_validation_logs`**
Registra todas as tentativas de validação.

```sql
CREATE TABLE crm_validation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crm TEXT NOT NULL,                           -- Número do CRM validado
  uf TEXT NOT NULL,                            -- Estado
  validation_result TEXT NOT NULL,             -- 'valid', 'invalid', 'suspicious'
  validation_method TEXT NOT NULL,             -- 'format', 'cache', 'manual', 'api'
  validated_by UUID,                           -- ID do validador
  validation_notes TEXT,                       -- Observações
  confidence_score DECIMAL(3,2),               -- Score de confiança (0.0-1.0)
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Índices:**
- `idx_crm_validation_logs_crm_uf` em (crm, uf)
- `idx_crm_validation_logs_created_at` em (created_at DESC)

### **Funções SQL:**

#### **1. `validate_crm_format(p_crm TEXT, p_uf TEXT)`**
Valida formato básico do CRM usando Regex.

```sql
SELECT validate_crm_format('123456', 'SP');
-- Retorna: { "is_valid": true, "formatted": "123456/SP" }
```

#### **2. `check_verified_doctor(p_crm TEXT, p_uf TEXT)`**
Busca médico no cache de verificados.

```sql
SELECT check_verified_doctor('123456', 'SP');
-- Retorna: JSON com dados do médico ou NULL
```

#### **3. `increment_doctor_trust(p_crm TEXT, p_uf TEXT)`**
Incrementa score de confiança após aprovação.

```sql
SELECT increment_doctor_trust('123456', 'SP');
-- Incrementa trust_score em +5 e total_prescriptions em +1
```

---

## 🔄 Fluxos de Validação

### **Fluxo 1: Validação Durante OCR**

```
1. Cliente faz upload da receita
   ↓
2. OCR extrai texto (Tesseract.js)
   ↓
3. Regex identifica CRM: "CRM: 123456/SP"
   ↓
4. crmValidationService.validateCrm("123456/SP")
   ├─ Validação de formato (Regex)
   ├─ Verificação de UF válida
   ├─ Busca no cache (verified_doctors)
   └─ Calcula score de confiança
   ↓
5. Retorna resultado:
   {
     isValid: true,
     formatted: "123456/SP",
     state: "SP",
     confidence: "high" | "medium" | "low",
     doctor: { ... },  // Se encontrado no cache
     issues: [],
     warnings: [],
     portalUrl: "https://portal.cfm.org.br/..."
   }
   ↓
6. Interface mostra:
   ✅ Badge verde "CRM Verificado" (se high confidence)
   ⚠️ Badge amarelo "Primeira Verificação" (se medium)
   ❌ Badge vermelho "CRM Inválido" (se invalid)
   🔗 Link para Portal CFM
```

### **Fluxo 2: Farmacêutico Aprova Receita**

```
1. Farmacêutico visualiza receita no dashboard
   ↓
2. Vê validação automática do CRM
   ├─ Verde: Médico conhecido, alto score → Confia
   ├─ Amarelo: Primeira vez → Verifica manualmente
   └─ Vermelho: CRM inválido → Rejeita ou consulta CFM
   ↓
3. Farmacêutico clica "Aprovar Receita"
   ↓
4. Sistema executa:
   - pharmacyService.approvePrescription(id, pharmacistId)
   - crmValidationService.incrementDoctorTrust(crm, uf)
   ↓
5. Se médico não estava no cache:
   - crmValidationService.addVerifiedDoctor({
       crm, uf, fullName, validatedBy: pharmacistId
     })
   - Adiciona ao cache com trust_score = 50
   ↓
6. Se médico já estava no cache:
   - trust_score += 5 (máximo 100)
   - total_prescriptions += 1
   ↓
7. Registra no log:
   - crm_validation_logs (result: 'valid', method: 'manual')
```

### **Fluxo 3: Gerenciar Médicos Verificados**

```
1. Farmacêutico acessa /pharmacy/verified-doctors
   ↓
2. Visualiza lista de médicos:
   ├─ Tab "Todos": Todos os médicos verificados
   ├─ Tab "Alta Confiança": trust_score >= 80
   └─ Tab "Inativos": status = 'inactive'
   ↓
3. Para cada médico, vê:
   - CRM/UF
   - Nome completo
   - Especialidades
   - Score de confiança (0-100)
   - Total de receitas aprovadas
   - Status (Ativo/Inativo)
   - Data de verificação
   ↓
4. Ações disponíveis:
   ├─ "Ver Histórico" → Abre modal com validation_logs
   ├─ "Portal CFM" → Abre link externo
   └─ "Desativar" → Marca como inativo (exige motivo)
```

---

## 📚 API Reference

### **crmValidationService**

#### **validateCrm(crmInput: string)**
Valida um CRM completo.

**Parâmetros:**
- `crmInput`: String com CRM (ex: "123456/SP", "123456 SP", "123456-SP")

**Retorno:**
```typescript
{
  isValid: boolean;
  formatted: string | null;     // "123456/SP"
  state: string | null;          // "SP"
  confidence: "high" | "medium" | "low";
  doctor?: VerifiedDoctor;       // Se encontrado no cache
  issues: string[];              // Erros críticos
  warnings: string[];            // Avisos
  portalUrl?: string;            // URL para consulta manual
}
```

**Exemplo:**
```typescript
const result = await crmValidationService.validateCrm("123456/SP");

if (result.isValid && result.confidence === "high") {
  console.log("✅ CRM Verificado!");
  console.log(`Médico: ${result.doctor.full_name}`);
  console.log(`Score: ${result.doctor.trust_score}/100`);
} else if (result.isValid && result.confidence === "medium") {
  console.log("⚠️ Primeira verificação - Validar manualmente");
} else {
  console.log("❌ CRM Inválido:", result.issues);
}
```

#### **addVerifiedDoctor(data)**
Adiciona médico ao cache após validação manual.

**Parâmetros:**
```typescript
{
  crm: string;              // "123456"
  uf: string;               // "SP"
  fullName: string;         // "Dr. João Silva"
  specialties?: string[];   // ["Cardiologia", "Clínica Geral"]
  validatedBy: string;      // UUID do farmacêutico
}
```

**Retorno:** `VerifiedDoctor`

#### **incrementDoctorTrust(crmNumber, crmState)**
Incrementa confiança do médico após aprovação.

**Parâmetros:**
- `crmNumber`: "123456"
- `crmState`: "SP"

**Efeitos:**
- `trust_score` += 5 (máximo 100)
- `total_prescriptions` += 1

#### **markDoctorInactive(crmNumber, crmState, reason?)**
Marca médico como inativo.

**Parâmetros:**
- `crmNumber`: "123456"
- `crmState`: "SP"
- `reason`: "CRM cassado pelo CFM"

**Efeitos:**
- `status` = 'inactive'
- Registra no log de validação

#### **listVerifiedDoctors(filters?)**
Lista médicos verificados com filtros.

**Filtros:**
```typescript
{
  state?: string;           // "SP"
  isActive?: boolean;       // true/false
  minTrustScore?: number;   // 80
}
```

**Retorno:** `VerifiedDoctor[]`

#### **getValidationHistory(crmNumber, crmState)**
Retorna histórico de validações de um CRM.

**Retorno:** `CrmValidationLog[]`

#### **getValidationStats()**
Estatísticas gerais do sistema.

**Retorno:**
```typescript
{
  totalDoctors: number;
  activeDoctors: number;
  highTrustDoctors: number;
  totalValidations: number;
}
```

#### **extractCrmFromText(text: string)**
Extrai CRMs de texto livre (útil para OCR).

**Retorno:** `string[]` (ex: ["123456/SP", "789012/RJ"])

#### **suggestCorrections(crmInput: string)**
Sugere correções para CRM com formato inválido.

**Retorno:** `string[]` (ex: ["123456/SP", "123456-SP"])

---

## 📖 Guia de Uso

### **Para Desenvolvedores:**

#### **1. Validar CRM em Formulário**

```tsx
import { crmValidationService } from "@/services/crmValidationService";
import { useState } from "react";

function CrmInput() {
  const [crm, setCrm] = useState("");
  const [validation, setValidation] = useState(null);

  const handleValidate = async () => {
    const result = await crmValidationService.validateCrm(crm);
    setValidation(result);
  };

  return (
    <div>
      <input 
        value={crm} 
        onChange={(e) => setCrm(e.target.value)}
        placeholder="123456/SP"
      />
      <button onClick={handleValidate}>Validar</button>
      
      {validation?.isValid && (
        <div className="text-green-600">
          ✅ CRM Válido: {validation.formatted}
        </div>
      )}
      
      {!validation?.isValid && validation?.issues && (
        <div className="text-red-600">
          ❌ {validation.issues.join(", ")}
        </div>
      )}
    </div>
  );
}
```

#### **2. Integrar com OCR**

```tsx
import { crmValidationService } from "@/services/crmValidationService";

async function processOCR(extractedText: string) {
  // Extrair CRMs do texto
  const crms = crmValidationService.extractCrmFromText(extractedText);
  
  // Validar cada CRM encontrado
  const validations = await Promise.all(
    crms.map(crm => crmValidationService.validateCrm(crm))
  );
  
  // Filtrar apenas válidos
  const validCrms = validations.filter(v => v.isValid);
  
  return validCrms;
}
```

#### **3. Aprovar Receita com Incremento de Confiança**

```tsx
async function approveRecipe(recipeId: string, crm: string, uf: string) {
  // 1. Aprovar receita
  await pharmacyService.approvePrescription(recipeId, pharmacistId);
  
  // 2. Incrementar confiança do médico
  await crmValidationService.incrementDoctorTrust(crm, uf);
  
  // 3. Se é primeira vez, adicionar ao cache
  const doctor = await crmValidationService.getVerifiedDoctor(crm, uf);
  if (!doctor) {
    await crmValidationService.addVerifiedDoctor({
      crm,
      uf,
      fullName: "Nome do médico extraído do OCR",
      validatedBy: pharmacistId
    });
  }
}
```

### **Para Farmacêuticos:**

#### **1. Interpretar Badges de Validação**

🟢 **Verde - "CRM Verificado" (High Confidence):**
- Médico conhecido no sistema
- Score de confiança ≥ 80
- Múltiplas receitas aprovadas anteriormente
- ✅ **Ação:** Pode aprovar com confiança

🟡 **Amarelo - "Primeira Verificação" (Medium Confidence):**
- Formato de CRM válido
- Primeira vez que vemos este médico
- Score de confiança < 80
- ⚠️ **Ação:** Verificar manualmente no Portal CFM

🔴 **Vermelho - "CRM Inválido" (Low):**
- Formato inválido ou UF incorreta
- CRM marcado como inativo
- ❌ **Ação:** Rejeitar ou solicitar nova receita

#### **2. Verificar CRM Manualmente**

1. Clique no link "🔍 Verificar no Portal CFM"
2. Abre portal.cfm.org.br com CRM pré-preenchido
3. Verifique:
   - Nome do médico confere
   - Especialidade compatível com prescrição
   - Situação: "Regular" (ativo)
4. Se válido: Aprove a receita
5. Se inválido: Rejeite com motivo

#### **3. Gerenciar Médicos Verificados**

**Acessar:** Dashboard → Botão "Médicos Verificados"

**Filtros Disponíveis:**
- **Todos:** Lista completa
- **Alta Confiança:** Score ≥ 80 (médicos confiáveis)
- **Inativos:** CRMs desativados

**Ações:**
- **Ver Histórico:** Todas as validações deste médico
- **Portal CFM:** Link direto para consulta
- **Desativar:** Marcar como inativo (ex: CRM cassado)

---

## 🔧 Troubleshooting

### **Problema 1: CRM não é reconhecido**

**Sintomas:**
- Badge vermelho "CRM Inválido"
- Mensagem: "Formato de CRM inválido"

**Causas Possíveis:**
1. Formato incorreto (ex: "CRM123456" sem UF)
2. UF inválida (ex: "XY" não existe)
3. OCR leu errado (ex: "0" como "O")

**Soluções:**
1. Verificar formato: deve ser "XXXXXX/UF" (6-7 dígitos + UF)
2. Usar função `suggestCorrections()`:
   ```tsx
   const suggestions = crmValidationService.suggestCorrections("123456S0");
   // Retorna: ["123456/SP"] (corrige "0" para "P")
   ```
3. Solicitar ao cliente que envie foto mais nítida

### **Problema 2: Médico conhecido aparece como "Primeira Verificação"**

**Sintomas:**
- Badge amarelo mesmo sendo médico recorrente
- Score de confiança baixo

**Causas Possíveis:**
1. Variação na escrita do CRM (ex: "123456/SP" vs "123456-SP")
2. Espaços extras no OCR
3. Médico foi marcado como inativo e reativado

**Soluções:**
1. O sistema normaliza automaticamente:
   ```typescript
   "123456/SP" === "123456 SP" === "123456-SP"
   ```
2. Se persistir, verificar na página de Médicos Verificados
3. Se necessário, adicionar manualmente:
   ```tsx
   await crmValidationService.addVerifiedDoctor({
     crm: "123456",
     uf: "SP",
     fullName: "Dr. João Silva",
     validatedBy: userId
   });
   ```

### **Problema 3: Score de confiança não aumenta**

**Sintomas:**
- Médico permanece com score 50-60 mesmo após várias aprovações

**Causas Possíveis:**
1. Função `incrementDoctorTrust()` não está sendo chamada
2. CRM/UF com formato diferente (não encontra no banco)
3. Erro na função RPC

**Soluções:**
1. Verificar se `incrementDoctorTrust()` é chamado após aprovação:
   ```tsx
   await crmValidationService.incrementDoctorTrust(crm, uf);
   ```
2. Verificar logs do Supabase:
   ```sql
   SELECT * FROM crm_validation_logs 
   WHERE crm = '123456' AND uf = 'SP' 
   ORDER BY created_at DESC;
   ```
3. Executar manualmente:
   ```sql
   SELECT increment_doctor_trust('123456', 'SP');
   ```

### **Problema 4: Falso Positivo (CRM inválido aprovado)**

**Sintomas:**
- Sistema aprovou CRM que não existe no CFM
- Badge verde para médico inexistente

**Causas Possíveis:**
1. Médico foi adicionado manualmente sem verificação
2. CRM foi cassado após ser adicionado ao cache
3. Erro humano na validação inicial

**Soluções:**
1. Marcar médico como inativo:
   ```tsx
   await crmValidationService.markDoctorInactive(
     crm, uf, 
     "CRM cassado pelo CFM - Consulta realizada em DD/MM/AAAA"
   );
   ```
2. Sistema bloqueará futuras receitas deste CRM
3. Revisar processo de validação manual da equipe

---

## 📊 Métricas e Monitoramento

### **KPIs do Sistema:**

1. **Taxa de Validação Automática:**
   ```sql
   SELECT 
     COUNT(*) FILTER (WHERE confidence = 'high') * 100.0 / COUNT(*) as taxa_auto
   FROM crm_validation_logs
   WHERE created_at >= NOW() - INTERVAL '30 days';
   ```

2. **Médicos de Alta Confiança:**
   ```sql
   SELECT COUNT(*) 
   FROM verified_doctors 
   WHERE trust_score >= 80 AND status = 'active';
   ```

3. **Tempo Médio de Aprovação:**
   ```sql
   SELECT AVG(approved_at - created_at) as tempo_medio
   FROM digital_prescriptions
   WHERE status = 'approved';
   ```

### **Alertas Recomendados:**

⚠️ **Alerta 1:** Mais de 50% de validações manuais
- Indica problemas com OCR ou formato de receitas
- **Ação:** Melhorar templates de receita ou treinar OCR

⚠️ **Alerta 2:** Aumento súbito de CRMs inválidos
- Possível fraude ou problema no sistema
- **Ação:** Investigar origem das receitas

⚠️ **Alerta 3:** Score de confiança geral < 60
- Cache de médicos insuficiente
- **Ação:** Validar mais receitas para popular cache

---

## 🚀 Roadmap Futuro

### **Fase 1: Integração com CFM (Q2 2026)**
- Parceria com CFM para API oficial
- Validação em tempo real
- Consulta automática de especialidades

### **Fase 2: Machine Learning (Q3 2026)**
- Modelo de ML para detectar receitas falsas
- Score de risco baseado em padrões
- Detecção de adulteração de imagem

### **Fase 3: Blockchain (Q4 2026)**
- Registro imutável de validações
- Auditoria descentralizada
- Conformidade com LGPD+

---

## 📞 Suporte

**Desenvolvedor Principal:** Softgen AI  
**Documentação Técnica:** `/docs`  
**Issues:** GitHub Issues  
**Suporte:** support@gojek-clone.com

---

**Última Atualização:** 21/02/2026  
**Versão:** 1.0.0  
**Status:** ✅ Produção