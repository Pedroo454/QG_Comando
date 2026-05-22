export interface ConcursoInfo {
  id: string;
  name: string;
  logo: string;
  description: string;
  examDate: string;
  editalStatus: string;
  subjects: string[];
  difficulty: "Alta" | "Média-Alta" | "Média";
  vagas: string;
  ageLimit: string;
  studyPlanTemplate: string[];
}

export const CONCURSOS_DATA: ConcursoInfo[] = [
  {
    id: "espcex",
    name: "EsPCEx (Escola de Cadetes)",
    logo: "🎖️",
    description: "Ingresso na conceituada Escola Preparatória de Cadetes do Exército, porta de entrada obrigatória para a carreira de Oficial Combatente de Linha de Ensino Militar Belicista.",
    examDate: "26 e 27 de Setembro de 2026",
    editalStatus: "Edital Publicado - Inscrições em breve",
    vagas: "440 Vagas (Masculino e Feminino)",
    ageLimit: "Mínimo 17 anos, máximo 22 anos em 31/dez",
    subjects: ["Matemática", "Física", "Química", "Português", "Redação", "Inglês", "Geografia", "História"],
    difficulty: "Alta",
    studyPlanTemplate: [
      "Prioridade semanal: Álgebra linear, Termodinâmica e Química Orgânica.",
      "Duas redações por semana focado em segurança nacional o geopolítica brasileira.",
      "Simulado completo nos sábados de manhã com cronômetro rígido de 4h30."
    ]
  },
  {
    id: "esa",
    name: "ESA (Sargentos das Armas)",
    logo: "⚔️",
    description: "Formação de sargentos combatentes do Exército Brasileiro nas armas de Infantaria, Cavalaria, Artilharia, Engenharia e Comunicações.",
    examDate: "04 de Outubro de 2026",
    editalStatus: "Edital Disponível para download",
    vagas: "1.100 Vagas de Nível Médio",
    ageLimit: "Mínimo 17 anos, máximo 24 anos (26 anos para saúde/música)",
    subjects: ["Língua Portuguesa", "Matemática", "História do Brasil", "Geografia do Brasil", "Língua Inglesa", "Redação"],
    difficulty: "Média-Alta",
    studyPlanTemplate: [
      "Estudo forte em Trigonometria básica e Geometria Plana.",
      "Revisão detalhada de História Geral da República e do Periodo Imperial.",
      "Treino de flexão de braço e barra fixa no contraturno das aulas."
    ]
  },
  {
    id: "eear",
    name: "EEAR (Especialistas de Aeronáutica)",
    logo: "✈️",
    description: "Excelente oportunidade técnica na Força Aérea Brasileira, atuando em eletrônica, mecânica de voo, controle de tráfego, comunicações e mais.",
    examDate: "21 de Junho de 2026 (CFS 1/2027)",
    editalStatus: "Processo Seletivo Aberto",
    vagas: "242 Vagas Ativas",
    ageLimit: "Mínimo 17 anos, máximo 25 anos em 31/dez",
    subjects: ["Língua Portuguesa", "Língua Inglesa", "Matemática", "Física"],
    difficulty: "Média",
    studyPlanTemplate: [
      "Foco total em Cinematica, Óptica e Eletricidade básica.",
      "Familiarização com vocabulário técnico de inglês militar em voo.",
      "Resolução de pelo menos 4 exames anteriores da banca EEAR nos finais de semana."
    ]
  },
  {
    id: "enem",
    name: "ENEM (Ensino Médio)",
    logo: "🎓",
    description: "O maior vestibular do país, utilizado como critério complementar na Escola Naval, IME, ITA e em diversas concessões públicas nacionais.",
    examDate: "08 e 15 de Novembro de 2026",
    editalStatus: "Cronograma divulgado pelo INEP",
    vagas: "Milhares via SiSU",
    ageLimit: "Não há limite de idade",
    subjects: ["Linguagens e Códigos", "Ciências Humanas", "Ciências da Natureza", "Matemática", "Redação"],
    difficulty: "Média-Alta",
    studyPlanTemplate: [
      "Análise aprofundada de redações modelo nota 1000 pelo INEP.",
      "Foco em Estatística, Funções Polinomiais e Ecologia na biologia.",
      "Cálculo de agilidade de leitura para suportar os extensos textos da prova."
    ]
  },
  {
    id: "provaopaulista",
    name: "Provão Paulista",
    logo: "☕",
    description: "Processo de avaliação seriada do estado de São Paulo, dando acesso direto sem intermediários às vagas da USP, UNICAMP, UNESP e FAMEMA.",
    examDate: "Novembro de 2026",
    editalStatus: "Divulgação do edital anual no meio do ano",
    vagas: "15.000 Vagas Estaduais Reservadas",
    ageLimit: "Inscritos matriculados no Ensino Médio de SP",
    subjects: ["Linguagens", "Ciências da Natureza", "Ciências Humanas", "Matemática", "Redação Dissertativa"],
    difficulty: "Média",
    studyPlanTemplate: [
      "Revisão do currículo paulista das disciplinas básicas.",
      "Simulação de provas com ênfase nas habilidades de ciências naturais da Unesp."
    ]
  },
  {
    id: "pmsp",
    name: "PMSP (Soldado)",
    logo: "🛡️",
    description: "Carreira Policial de linha de frente para guarnecer a ordem pública do Estado de São Paulo, integrando a gloriosa Polícia Militar (Vunesp).",
    examDate: "28 de Junho de 2026",
    editalStatus: "Inscrições abertas no portal Vunesp",
    vagas: "2.700 Vagas Femininas e Masculinas",
    ageLimit: "Mínimo 17 anos, máximo 30 anos",
    subjects: ["Língua Portuguesa", "Matemática em nível médio", "Conhecimentos Gerais", "Informática", "Noções de Adm. Pública", "Redação"],
    difficulty: "Média",
    studyPlanTemplate: [
      "Revisar o código penal e preceitos constitucionais exigidos pela banca.",
      "Interpretação lógica de frações, regra de três e porcentagem financeira da Vunesp.",
      "Simular corrida e flexão do TAF que possui reprovação superior a 40%."
    ]
  },
  {
    id: "cfppmsp",
    name: "Oficial PM (Barro Branco)",
    logo: "⚔️",
    description: "Ingresso direto como Aluno-Oficial PM na Academia do Barro Branco, capacitando assessores e comandantes táticos de alta patente institucional.",
    examDate: "16 de Agosto de 2026",
    editalStatus: "Edital Publicado por FGV/Vunesp",
    vagas: "200 Vagas de Bacharelado",
    ageLimit: "Mínimo 17 anos, máximo 30 anos em 31/dez",
    subjects: ["Ciências Humanas", "Linguagens e Códigos", "Matemática", "Física", "Química", "Filosofia e Sociologia", "Informática", "Direito e Adm. Pública", "Redação"],
    difficulty: "Alta",
    studyPlanTemplate: [
      "Aprofundamento em Direitos Humanos e Noções de Administração Constitucional.",
      "Análise de textos filosóficos e contextualização das ciências da natureza.",
      "Prática de redação técnica dissertativa com temas de ética estrutural pública."
    ]
  }
];
