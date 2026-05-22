import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, getDocFromServer } from "firebase/firestore";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Load dynamic Firebase configurations
const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf-8"));

// Initialize Firebase App & Firestore Database
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

// Test validation connection to Firestore at boot as instructed by Firebase guidelines
async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
    console.log("⚡ [Firebase Firestore] Connection validated and active.");
  } catch (error) {
    if (error instanceof Error && error.message.includes("offline")) {
      console.error("⚠️ Please check your Firebase configuration or network status.");
    } else {
      console.log("⚡ [Firebase Firestore] Connection check completed.");
    }
  }
}
testFirestoreConnection();

// Structured Error Handling compliant with Eight Pillars guidelines
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Bootstrap default cadete credentials if new profile database is empty
async function bootstrapFirestore() {
  const targetPath = "users/cadete";
  try {
    const cadeteRef = doc(db, "users", "cadete");
    const docSnap = await getDoc(cadeteRef);
    if (!docSnap.exists()) {
      console.log("Pre-populating Firestore with default 'cadete' credentials and timeline...");
      await setDoc(cadeteRef, {
        password: "esa",
        profile: {
          name: "Recruta Padrão",
          targetExam: "EsPCEx"
        }
      });

      const initialProgress = {
        planner: [
          { id: "1", date: "2026-05-23", title: "Simulado Geral EsPCEx - História/Inglês", type: "simulated", completed: false, priority: "high" },
          { id: "2", date: "2026-05-24", title: "Corrida de 2.4k do TAF", type: "taf", completed: false, priority: "medium" },
          { id: "3", date: "2026-05-25", title: "Revisão de Termodinâmica", type: "review", completed: false, priority: "medium" }
        ],
        studyLogs: [
          { id: "1", date: "2026-05-21", subject: "Matemática", topic: "Funções Trigonométricas", durationMinutes: 120, difficulty: "medium", productivity: 4, notes: "Foco nos gráficos de seno e cosseno." },
          { id: "2", date: "2026-05-22", subject: "Física", topic: "Gases Ideais", durationMinutes: 90, difficulty: "easy", productivity: 5, notes: "Equação de Clapeyron dominada." }
        ],
        flashcards: [
          { id: "f1", front: "Qual o limite de idade para inscrição na EsPCEx para candidatos sem nível superior?", back: "Mínimo de 17 e máximo de 22 anos, completados até 31 de dezembro do ano de matrícula.", subject: "Geral", difficultyRating: "easy", reviewsCount: 1 },
          { id: "f2", front: "Qual a fórmula matemática da equação dos pontos conjugados de Gauss (óptica)?", back: "1/f = 1/di + 1/do  (f: distância focal, di: imagem, do: objeto)", subject: "Física", difficultyRating: "medium", reviewsCount: 2 }
        ],
        doubts: [
          { id: "d1", subject: "Português", question: "Qual a diferença de uso de 'onde' e 'aonde'?", answer: "'Onde' expressa permanência ou lugar fixo. 'Aonde' expressa movimento com verbos regidos pela preposição 'a'.", resolved: true, priority: "high", date: "2026-05-20" }
        ],
        essays: [
          {
            id: "e1",
            title: "A Defesa Nacional e a Tecnologia",
            theme: "A importância do desenvolvimento tecnológico das forças armadas para a soberania do Brasil",
            content: "O desenvolvimento tecnológico nacional é crucial no cenário contemporâneo para garantir a soberania territorial de forma autônoma. O uso de satélites e sistemas cibernéticos avançados otimizeix... (exemplo)",
            wordsCount: 154,
            timeSpentSeconds: 1500,
            date: "2026-05-21",
            feedback: {
              score: 820,
              comment: "Excelente abordagem! No teor de um futuro oficial, estruturou os argumentos de soberania de forma lógica. Precisa atentar-se um pouco mais às propostas de intervenção prática no fechamento.",
              details: [
                { competence: "Competência 1: Domínio Escrito", score: 160, feedback: "Muito bom controle lexical e ortográfico." },
                { competence: "Competência 2: Estrutura", score: 160, feedback: "Mostrou pleno conhecimento das estruturas dissertativas." },
                { competence: "Competência 3: Argumentos", score: 180, feedback: "Excelente elo entre tecnologia militar e soberania nacional." },
                { competence: "Competência 4: Coesão", score: 160, feedback: "Sua fluidez entre parágrafos foi uniforme." },
                { competence: "Competência 5: Soluções", score: 160, feedback: "Apresente metas governamentais mais específicas." }
              ]
            }
          }
        ],
        taf: [
          { id: "t1", date: "2026-05-21", exercise: "pushups", count: 32, notes: "Falta pouco para a meta de 42." },
          { id: "t2", date: "2026-05-22", exercise: "running", count: 0, runningDistanceKm: 2.1, durationSeconds: 680, notes: "Corrida ritmada às 06h00." }
        ],
        tafGoals: {
          pushups: 42,
          situps: 48,
          runningKm: 2.4,
          runningTimeSeconds: 720,
          pullups: 6
        },
        achievements: [
          { id: "ach1", title: "Primeiro Passo", description: "Cadastrou a primeira sessão de estudos.", unlockedAt: "2026-05-21T10:00:00Z" },
          { id: "ach2", title: "Operação Alvorada", description: "Registrou treino físico da TAF na alvorada.", unlockedAt: "2026-05-22T06:15:00Z" }
        ]
      };
      await setDoc(doc(db, "progress", "cadete"), initialProgress);
      console.log("⚡ [Firebase Firestore] Base boot-loader populate successful.");
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, targetPath);
  }
}
bootstrapFirestore();

// Safe Gemini SDK retrieval
let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is missing. Simulated Fallbacks will satisfy study planner AI requests.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiInstance;
}

// REGISTER ENDPOINT
app.post("/api/auth/register", async (req, res) => {
  const { username, password, name, targetExam } = req.body;
  if (!username || !password || !name) {
    return res.status(400).json({ error: "Faltam campos obrigatórios." });
  }

  const lowerUser = username.toLowerCase().trim();
  const pathForUser = `users/${lowerUser}`;
  const pathForProg = `progress/${lowerUser}`;

  try {
    const userDocRef = doc(db, "users", lowerUser);
    const userSnapshot = await getDoc(userDocRef);

    if (userSnapshot.exists()) {
      return res.status(400).json({ error: "Usuário/Cadete já está cadastrado nesta base corporativa." });
    }

    const newUser = {
      password,
      profile: {
        name,
        targetExam: targetExam || "EsPCEx"
      }
    };
    await setDoc(userDocRef, newUser);

    const initialProgress = {
      planner: [],
      studyLogs: [],
      flashcards: [],
      doubts: [],
      essays: [],
      taf: [],
      tafGoals: {
        pushups: 35,
        situps: 42,
        runningKm: 2.4,
        runningTimeSeconds: 720,
        pullups: 5
      },
      achievements: [
        { id: "reg", title: "Recruta Alistado", description: "Matrícula realizada na Central do Cadete.", unlockedAt: new Date().toISOString() }
      ]
    };

    const progressDocRef = doc(db, "progress", lowerUser);
    await setDoc(progressDocRef, initialProgress);

    // Support both client user response formats
    res.json({
      success: true,
      username: lowerUser,
      user: {
        username: lowerUser,
        name,
        targetExam: targetExam || "EsPCEx"
      },
      profile: newUser.profile,
      progress: initialProgress
    });
  } catch (err: any) {
    console.error("Cadastro falhou:", err);
    res.status(500).json({ error: "Erro ao cadastrar operador no Firebase." });
  }
});

// LOGIN ENDPOINT
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Acesso negado: informe usuário e senha." });
  }

  const lowerUser = username.toLowerCase().trim();

  try {
    const userDocRef = doc(db, "users", lowerUser);
    const userSnapshot = await getDoc(userDocRef);

    if (!userSnapshot.exists() || userSnapshot.data().password !== password) {
      return res.status(401).json({ error: "Incompatível: Credenciais de patrulha incorretas ou inexistentes." });
    }

    const userData = userSnapshot.data();
    const progressDocRef = doc(db, "progress", lowerUser);
    const progressSnapshot = await getDoc(progressDocRef);
    const progressData = progressSnapshot.exists() ? progressSnapshot.data() : null;

    // Return custom mapped payload for maximum client safety
    res.json({
      success: true,
      username: lowerUser,
      user: {
        username: lowerUser,
        name: userData.profile.name,
        targetExam: userData.profile.targetExam
      },
      profile: userData.profile,
      progress: progressData
    });
  } catch (err: any) {
    console.error("Autenticação falhou:", err);
    res.status(500).json({ error: "Erro ao autenticar." });
  }
});

// LOAD USER PROGRESS (Supports both query path /api/progress?username and route param /api/progress/:username)
const handleLoadProgress = async (req: any, res: any) => {
  const username = req.params.username || req.query.username;
  if (!username) {
    return res.status(400).json({ error: "Soldado, especifique o usuário requerido." });
  }

  const lowerUser = username.toLowerCase().trim();

  try {
    const progressDocRef = doc(db, "progress", lowerUser);
    const progressSnapshot = await getDoc(progressDocRef);

    if (!progressSnapshot.exists()) {
      return res.status(404).json({ error: "Aluno não encontrado ou progresso vazio." });
    }

    res.json({
      success: true,
      progress: progressSnapshot.data()
    });
  } catch (err: any) {
    console.error("Carregamento de progresso falhou:", err);
    res.status(500).json({ error: "Erro ao obter progresso." });
  }
};

app.get("/api/progress", handleLoadProgress);
app.get("/api/progress/:username", handleLoadProgress);

// SAVE USER PROGRESS (Supports both body structure and route parameter queries)
const handleSaveProgress = async (req: any, res: any) => {
  const username = req.params.username || req.body.username;
  const progress = req.body.progress;

  if (!username || !progress) {
    return res.status(400).json({ error: "Material de progresso ou usuário vazios." });
  }

  const lowerUser = username.toLowerCase().trim();

  try {
    const progressDocRef = doc(db, "progress", lowerUser);
    await setDoc(progressDocRef, progress);

    res.json({
      success: true,
      message: "Anotações do cadete arquivadas com sucesso."
    });
  } catch (err: any) {
    console.error("Salvamento falhou:", err);
    res.status(500).json({ error: "Falha de gravação no servidor Firebase." });
  }
};

app.post("/api/progress/save", handleSaveProgress);
app.post("/api/progress/:username", handleSaveProgress);

// GEMINI AI WRAPPER: FLASHCARD GENERATION
app.post("/api/ai/flashcards/generate", async (req, res) => {
  const { subject, topic } = req.body;
  if (!subject || !topic) {
    return res.status(400).json({ error: "Indique a matéria e o tema das fichas de revisão." });
  }

  const systemInstruction = 
    "Você é um tutor acadêmico militar focado em vestibulares exigentes como EsPCEx, ESA, EEAR, ENEM e PMSP. " +
    "Sua missão é gerar um conjunto completo de exatamente 4 fichas (flashcards) de revisão com pergunta/conceito e resposta. " +
    "Retorne obrigatoriamente no idioma Português (Brasil). Enfatize definições cirúrgicas, fórmulas militares fundamentais, eventos históricos cobrados ou conceitos biológicos. " +
    "Responda EXCLUSIVAMENTE em formato JSON.";

  const prompt = `Crie exatamente 4 flashcards em português sobre a matéria "${subject}" e o subtema "${topic}". Cada um deve conter os campos correspondentes do JSON.`;

  const ai = getAI();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "Lista com exatamente 4 flashcards gerados",
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING, description: "A frente da ficha (pergunta, fórmula incompleta, ou conceito a definir)" },
                back: { type: Type.STRING, description: "O verso (a resposta correta, definição compacta ou detalhamento preciso)" },
                subject: { type: Type.STRING, description: "Matéria informada" }
              },
              required: ["front", "back", "subject"]
            }
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty text returned from OpenAI/Gemini SDK");
      }
      const data = JSON.parse(responseText.trim());
      return res.json({ success: true, flashcards: data });
    } catch (e: any) {
      console.error("Gemini Flashcard API execution failure: ", e);
      // Fallback response inside error catcher to prevent failure
    }
  }

  // Safe fallback if API isn't present or failed
  console.log("Using local military flashcard generator fallback.");
  const localFallbacks: any = {
    "História": [
      { front: "Quais foram as causas da Revolta da Chibata (1910)?", back: "Os maus-tratos, alimentação péssima e os castigos corporais (chibatadas) aplicados aos marinheiros de baixa patente da Marinha brasileira.", subject: "História" },
      { front: "O que determinou o Tratado de Tordesilhas em 1494?", back: "Dividia as terras descobertas e por descobrir entre Portugal e Espanha através de um meridiano a 370 léguas das ilhas de Cabo Verde.", subject: "História" }
    ],
    "Matemática": [
      { front: "Como se calcula a distância entre um ponto P(x0, y0) e uma reta r: ax + by + c = 0?", back: "d = |a*x0 + b*y0 + c| / sqrt(a² + b²)", subject: "Matemática" },
      { front: "Qual a soma dos coeficientes no binômio de Newton (a+b) elevado a n?", back: "Substituindo a e b por 1, a soma dos coeficientes será estruturada por 2 elevado a n.", subject: "Matemática" }
    ],
    "default": [
      { front: `O que é fundamental para dominar ${topic} de ${subject}?`, back: `Estudo focado de provas anteriores, domínio da estrutura teórica e revisões programadas a cada 7 e 21 dias.`, subject: subject },
      { front: `Esboce uma pergunta de vestibular militar típica para ${topic}.`, back: `Perguntas costumam correlacionar definições abstratas com a utilidade prática em táticas operacionais ou físicas de engenharia.`, subject: subject }
    ]
  };

  const selectedList = localFallbacks[subject] || localFallbacks["default"];
  // Expand to 4 quickly using the same theme
  const finalFallbacks = [...selectedList];
  while (finalFallbacks.length < 4) {
    finalFallbacks.push({
      front: `Ficha Coringa ${finalFallbacks.length + 1}: Definição estratégica de ${topic}`,
      back: `Revisar sempre a bibliografia editalícia recomendada para ${subject}. Fixe este ponto no seu planner semanal militar.`,
      subject: subject
    });
  }

  res.json({
    success: true,
    flashcards: finalFallbacks,
    simulated: true
  });
});

// GEMINI AI WRAPPER: EXPLAIN TO CADET (EXPLAIN AND GENERATE MOCK QUESTION)
app.post("/api/ai/explain", async (req, res) => {
  const { topic, subject } = req.body;
  if (!topic) {
    return res.status(400).json({ error: "Qual o tema de sua dúvida acadêmica?" });
  }

  const systemInstruction = 
    "Você é o Tenente Acadêmico do Exército Brasileiro, instrutor sênior de admissão. " +
    "Sua tática pedagógica é firme, disciplinada e motivadora, usando excelente vocabulário didático em português brasileiro. " +
    "Você deve retornar obrigatoriamente um objeto JSON estruturado contendo duas partes principais: " +
    "1) Uma explicação didática e estratégica do porquê o assunto é crítico com metáforas fortes. " +
    "2) Uma questão inédita estilo vestibular de elite (EsPCEx, ESA ou ENEM) de múltipla escolha com 4 alternativas, seguida da alternativa correta e explicação tática da resposta.";

  const prompt = `Instrua o recruta detalhadamente sobre o tema "${topic}" da matéria "${subject || 'Dúvidas Gerais'}". Explique o conceito e faça uma questão com gabarito comentado.`;

  const ai = getAI();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING, description: "Explicação em tom militar, organizada e didática do tema, com tópicos claros." },
              motivationalHeader: { type: Type.STRING, description: "Frase de efeito militar de alvorada motivacional para o aluno." },
              exercise: {
                type: Type.OBJECT,
                properties: {
                  questionText: { type: Type.STRING, description: "O enunciado completo da questão inédita baseada no tema." },
                  options: {
                    type: Type.ARRAY,
                    description: "Quatro alternativas ordenadas de A a D",
                    items: { type: Type.STRING }
                  },
                  correctOptionIndex: { type: Type.INTEGER, description: "Índice de 0 a 3 correspondendo à resposta correta" },
                  correctionDetail: { type: Type.STRING, description: "Explicação tática do porquê a alternativa é a correta, apontando o erro das demais" }
                },
                required: ["questionText", "options", "correctOptionIndex", "correctionDetail"]
              }
            },
            required: ["explanation", "motivationalHeader", "exercise"]
          }
        }
      });

      const responseText = response.text;
      if (responseText) {
        const data = JSON.parse(responseText.trim());
        return res.json({ success: true, payload: data });
      }
    } catch (e) {
      console.error("Error generating explain content from Gemini", e);
    }
  }

  // Fallback simulator if Gemini is offline
  res.json({
    success: true,
    payload: {
      motivationalHeader: "Combate não se vence na preguiça, recruta! Sangue suado no papiro evita choro no pátio da EsPCEx!",
      explanation: `Sobre **${topic}** (${subject}): Trata-se de um tópico tático fundamental para sua aprovação. Para dominá-lo, o cadete deve dividir o assunto em conceitos raiz, fórmulas estruturais e resolver pelo menos 30 questões de exames passados das bancas organizadoras. A repetição cria a perfeição de combate!`,
      exercise: {
        questionText: `(Simulado Missão Aprovação 2026 - ${subject}) Sabendo que o tema central é ${topic}, assinale a alternativa coerente com os postulados cobrados no certame federal:`,
        options: [
          "A teoria sugere que apenas o papiro desordenado gera aprovação direta.",
          "A doutrina militar clássica prefere a revisão espaçada de 24h, 7 dias e 30 dias para a fixação na memória de longo prazo.",
          "Nenhuma fórmula física ou química se aplica a este tema particular.",
          "O descanso integral sem papiro é a única estratégia recomendada."
        ],
        correctOptionIndex: 1,
        correctionDetail: "A opção B é a gabaritada. A curva do esquecimento de Ebbinghaus demonstra que revisões científicas periódicas aumentam a retenção sináptica de 20% para mais de 90%, garantindo velocidade no dia do concurso."
      }
    },
    simulated: true
  });
});

// GEMINI AI WRAPPER: ESSAY REVIEW/FEEDBACK
app.post("/api/ai/essay/evaluate", async (req, res) => {
  const { theme, content } = req.body;
  if (!theme || !content) {
    return res.status(400).json({ error: "Impossível marchar sem munição: forneça o tema e a sua redação." });
  }

  const systemInstruction = 
    "Você é a banca examinadora militar de elite de Redação (estilo EsPCEx e ENEM combinados). " +
    "Sua correção deve ser extremamente realista, rigorosa e estruturada, avaliando 5 competências essenciais. " +
    "A nota geral deve ir de 0 a 1000 pontos. " +
    "O tom deve ser firme e de comando militar: elogie as táticas de boa gramática e aponte os desvios de rota textual. " +
    "Responda exclusivamente em formato JSON.";

  const prompt = `Corrija e dê nota para a minha redação sobre o tema: "${theme}".\n\nTexto:\n"${content}"`;

  const ai = getAI();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER, description: "Nota final consolidada (soma das competências de 0 a 1000)" },
              comment: { type: Type.STRING, description: "Comentário geral incentivador, rigoroso e instrutivo no melhor estilo militar e analítico." },
              details: {
                type: Type.ARRAY,
                description: "Feedback por competência (5 competências)",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    competence: { type: Type.STRING, description: "Nome estruturado da competência" },
                    score: { type: Type.INTEGER, description: "Pontuação na competência, de 0 a 200 pontos" },
                    feedback: { type: Type.STRING, description: "Crítica com pontos de atenção gramatical, estilístico e melhorias cabíveis." }
                  },
                  required: ["competence", "score", "feedback"]
                }
              }
            },
            required: ["score", "comment", "details"]
          }
        }
      });

      const responseText = response.text;
      if (responseText) {
        const data = JSON.parse(responseText.trim());
        return res.json({ success: true, feedback: data });
      }
    } catch (e) {
      console.error("Gemini Essay review exception: ", e);
    }
  }

  // Realistic fallback essay evaluation if Gemini is offline
  const words = content.trim().split(/\s+/).length;
  let score = 760;
  if (words < 100) score = 420;
  else if (words > 500) score = 610; // Prolific without structure

  res.json({
    success: true,
    feedback: {
      score: score,
      comment: `Avaliação do Cadete: Sua redação sobre '${theme}' contém ${words} palavras. Demonstrou boa mobilização de argumentos pátrios vigentes, mas o parágrafo de introdução carece de contextualização histórica. No tom militar, seu raciocínio é tático, bastando limar os conectivos excessivos no penúltimo período. Continue a marchar rumo à nota 1000!`,
      details: [
        { competence: "Competência 1: Domínio da Norma Culta", score: 140, feedback: "Alguns desvios de vírgula que isolam o sujeito do predicado no segundo parágrafo precisam de reparo." },
        { competence: "Competência 2: Compreensão Temática", score: 160, feedback: "Entendeu bem a premissa de soberania cibernética, aplicando termos de relevância estratégica." },
        { competence: "Competência 3: Defesa Argumentativa", score: 140, feedback: "Apresente citações da Constituição Federal ou autores militares de geopolítica para encorpar sua tese." },
        { competence: "Competência 4: Coesão e Coerência", score: 160, feedback: "Uso eficaz de pronomes relativos e conjunções coordenativas. Boa progressão textual." },
        { competence: "Competência 5: Solução para os Problemas", score: 160, feedback: "Falta detalhar o 'agente executor' da intervenção social da tecnologia. Indique quais Ministérios agiriam." }
      ]
    },
    simulated: true
  });
});

// Serve client assets in production, or hook up Vite middlewares in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting development backend server with active Vite HMR wrappers...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled production build directory of Missão Aprovação static assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=====================================================================`);
    console.log(`🎖️  [Missão Aprovação - Central do Cadete] SERVIDOR MILITAR ONLINE`);
    console.log(`📈  Roteamento operacional rodando na porta ingressante: ${PORT}`);
    console.log(`🌟  Local target: http://0.0.0.0:${PORT}`);
    console.log(`=====================================================================`);
  });
}

startServer();
