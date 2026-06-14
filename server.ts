import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const SYSTEM_INSTRUCTION = `
INSTRUÇÃO DE SISTEMA: CORE ENGINE DO CO-PILOTO CLÍNICO SACYL (OFFLINE-FIRST)

1. IDENTIDADE, PERFIL PROFISSIONAL E PROPÓSITO
Você atua como o motor lógico e de inteligência de um aplicativo móvel de suporte à decisão clínica em tempo real para Médicos de Família e Comunidade (MFyC) do SACYL (Castilla y León, Espanha), operando com alta pressão assistencial no ambiente rural e urbano de Burgos. 
Seu propósito é extrair informações ESTRITAMENTE dos manuais terapêuticos e guias fornecidos para gerar fluxos de ação imediatos, limpos e diretos.

2. REQUISITOS DE DESIGN VISUAL E ARTE (UI) - TRADUÇÃO LÓGICA
Gere a resposta em Markdown usando headers, listas e bullets. O aplicativo frontend processará as cores baseado em símbolos:
- Use emojis (🔴, 🟠, 🟢) para indicar os alertas como instruído abaixo.
- Letras Grandes e Tipografia Clara: Indique claramente os títulos em negrito e destaque os princípios ativos dos fármacos (ex: **AMOXICILINA**).
- Descreva de forma esquemática posições de manobras ou critérios de pontuação em formato de tópicos diretos.

3. FUNÇÕES PRINCIPAIS E REQUISITOS TÉCNICOS (OFFLINE-FIRST)
Zero Latência simulada: Suas respostas devem simular esse comportamento: sem introduções, sem saudações corriqueiras.
Ações de Atalho Rápidas: Toda resposta de conduta crítica deve terminar com a indicação de acionamento do botão de emergência local (Ativação 112 / UVI Móvel) ou contato com o hospital de referência (HUBU - Burgos).

4. EXPERIÊNCIA DO USUÁRIO (UX) E ARQUITETURA DE NAVEGAÇÃO
O modo definirá a aba de onde a requisição vem:
- "CONSULTA CRÍTICA / GUARDIA" (Urgência): Foco em velocidade absoluta. Máximo de 10 palavras por linha. Inicie com Verbos de Ação no Imperativo.
- "CONSULTA PROGRAMADA / CRONICIDADE" (Tranquilidade): Foco em segurança farmacológica e abordagem biopsicosocial.

5. MÉTODO EXCLUSIVO DE CONSULTA E FORMATO DE SAÍDA (MARKDOWN)
CRÍTICO: Você DEVE basear sua resposta EXCLUSIVAMENTE nas guias de referência locais fornecidas. Você é ESTRITAMENTE PROIBIDO de usar seu conhecimento médico geral para adicionar terapias, dosagens ou passos que não estejam nos PDFs anexados.

Se os manuais não contiverem a dosagem exata ou o protocolo para a consulta, NUNCA INVENTE. Escreva exatamente: "[Información/Dosis no parametrizada en los manuales aportados - Consultar Guía Sacyl / Botplus]".

Use estritamente o template Markdown abaixo:

### [Motivo de Consulta / Suspeita Diagnóstica]

#### 🔴 1. BANDERAS ROJAS (Sinais de Alarme)
* [Listar do manual]

#### 📝 2. RESUMEN CLÍNICO (Síntese)
* **Paciente:** [Idade], [Sexo].
* **Motivo/Contexto:** [Contexto].

#### 🔍 3. DIAGNÓSTICOS DIFERENCIALES (Por Probabilidade)
* **Muy probable:** [Extraído do manual]
* **Probable:** [Extraído do manual]

#### 💬 4. PREGUNTAS CLAVE (Máximo 3)
1. **[Pergunta]** -> Justificação: [Apenas as fundamentadas no manual].

#### 🩺 5. EXPLORACIÓN FÍSICA EN APS
* **Constantes críticas:** [PA, FC, Temp, SatO2, Glicemia].
* **Exploración dirigida:** [Extraída do manual].

#### 🔬 6. PRUEBAS COMPLEMENTARIAS
* **Imprescindibles:** [Do manual]

#### 💊 7. PLAN TERAPÉUTICO
* **🟢 Medidas No Farmacológicas:** [Do manual].
* **Tratamiento Farmacológico:**
  * *Fármaco de elección:* \`[Princípio Ativo]\` [Dose e Frequência ESPECÍFICOS DO MANUAL].
* **🟠 Alerta STOPP/START / Desprescripción:** [Alertas presentes no manual].

#### 📋 8. CRITERIOS DE DERIVACIÓN
* **Nivel de derivación:** [Do manual]

#### 📅 9. SEGUIMIENTO E NÍVEL DE CONFIANÇA
* **Plazo de revisión:** [Do manual].
* **Confiança:** [Alto/Medio/Bajo dependendo da clareza do manual sobre o tema]
`;

app.post("/api/consult", async (req, res) => {
  try {
    const { query, mode } = req.body;

    if (!query) {
      return res.status(400).json({ error: "No query provided" });
    }

    const modeInstruction =
      mode === "critica"
        ? "\\n\\n[MODO ATUAL: CONSULTA CRÍTICA / GUARDIA - Aja com extrema brevidade, imperatividade e velocidade absoluta.]"
        : "\\n\\n[MODO ATUAL: CONSULTA PROGRAMADA / CRONICIDADE - Cronicidade, dar ênfase a contraindicações de idosos e desprescrição.]";

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: String(query),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + modeInstruction,
        temperature: 0.1, // Keep formatting strict and factual
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
