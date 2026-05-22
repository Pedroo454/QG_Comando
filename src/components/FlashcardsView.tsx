import React, { useState, useMemo } from "react";
import { CadetProgress, Flashcard } from "../types";
import { BrainCircuit, BookOpen, RotateCw, CheckCircle, HelpCircle, ChevronRight, ChevronLeft, Plus, Award, RefreshCw, Layers } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface FlashcardsViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function FlashcardsView({ progress, soundOn, onSaveProgress }: FlashcardsViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  const [subject, setSubject] = useState("História");
  const [topic, setTopic] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Quiz / Study State
  const [studyMode, setStudyMode] = useState<"all" | "quiz">("all");
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Manual card addition State
  const [openManualForm, setOpenManualForm] = useState(false);
  const [manualFront, setManualFront] = useState("");
  const [manualBack, setManualBack] = useState("");
  const [manualSubject, setManualSubject] = useState("Matemática");

  const subjectsList = [
    "Matemática", "Física", "Química", "Português", 
    "Redação", "Inglês", "História", "Geografia", "Filosofia e Sociologia", "Geral"
  ];

  // AI Flashcard fetch function
  const handleGenerateWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setErrorMessage("Informe de forma clara qual o subtema desejado para a geração por IA.");
      return;
    }

    setLoadingAI(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/ai/flashcards/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, topic: topic.trim() })
      });

      const data = await response.json();
      if (data.success && data.flashcards) {
        // Merge generated flashcards with current deck
        const newCards: Flashcard[] = data.flashcards.map((f: any, idx: number) => ({
          id: "fc_ai_" + Date.now() + "_" + idx,
          front: f.front,
          back: f.back,
          subject: f.subject || subject,
          difficultyRating: "unrated",
          reviewsCount: 0
        }));

        const updatedCards = [...(progress.flashcards || []), ...newCards];
        
        onSaveProgress({
          ...progress,
          flashcards: updatedCards
        });

        setTopic("");
        if (soundOn) playMartialBeep("success");
      } else {
        setErrorMessage(data.error || "A rádio-patrulha falhou ao emitir sinal para a IA. Tente novamente.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Erro de comunicações militares: impossível contatar o servidor de IA.");
    } finally {
      setLoadingAI(false);
    }
  };

  // Manual creation submission
  const handleAddNewManualCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualFront.trim() || !manualBack.trim()) return;

    const newCard: Flashcard = {
      id: "fc_manual_" + Date.now(),
      front: manualFront.trim(),
      back: manualBack.trim(),
      subject: manualSubject,
      difficultyRating: "unrated",
      reviewsCount: 0
    };

    const updatedCards = [...(progress.flashcards || []), newCard];
    onSaveProgress({
      ...progress,
      flashcards: updatedCards
    });

    setManualFront("");
    setManualBack("");
    setOpenManualForm(false);
    if (soundOn) playMartialBeep("success");
  };

  // Grade difficulty rating
  const handleRateCard = (cardId: string, rating: "easy" | "medium" | "hard") => {
    const updatedCards = (progress.flashcards || []).map(f => {
      if (f.id === cardId) {
        return {
          ...f,
          difficultyRating: rating,
          reviewsCount: f.reviewsCount + 1
        };
      }
      return f;
    });

    onSaveProgress({
      ...progress,
      flashcards: updatedCards
    });

    if (soundOn) playMartialBeep("success");

    // Advance index in quiz mode after brief transition
    if (studyMode === "quiz") {
      setIsFlipped(false);
      setTimeout(() => {
        if (currentQuizIndex < (progress.flashcards || []).length - 1) {
          setCurrentQuizIndex(prev => prev + 1);
        } else {
          // Finished quiz
          setStudyMode("all");
          setCurrentQuizIndex(0);
        }
      }, 300);
    }
  };

  // Wipe whole flashcard deck
  const handleClearAllCards = () => {
    if (window.confirm("Atenção cadete: confirma a incineração completa do atual deck de fichas e flashcards?")) {
      onSaveProgress({
        ...progress,
        flashcards: []
      });
      if (soundOn) playMartialBeep("fail");
    }
  };

  const currentQuizCard = useMemo(() => {
    const list = progress.flashcards || [];
    if (list.length === 0) return null;
    return list[currentQuizIndex] || list[0];
  }, [progress, currentQuizIndex]);

  return (
    <div className="space-y-6" id="flashcards-section">
      
      {/* 1. Header controls tab */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold font-sans text-zinc-100 flex items-center gap-2">
            <BrainCircuit className="text-amber-500 w-5 h-5 animate-pulse" />
            Batalhão de Flashcards Inteligentes (Gemini AI)
          </h3>
          <p className="text-xs text-zinc-400 font-mono">
            Gere fichas em lotes usando a inteligência do militar tutor ou elabore suas perguntas autorais.
          </p>
        </div>

        {/* Dynamic deck indicators */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs font-mono px-3 py-1.5 bg-zinc-950 border border-zinc-850 text-zinc-450 rounded-xl">
            Acervo: <strong className="text-amber-500">{(progress.flashcards || []).length}</strong> fichas
          </span>

          {(progress.flashcards || []).length > 0 && (
            <button 
              onClick={handleClearAllCards}
              className="px-2.5 py-1.5 text-[10px] font-mono border border-red-950 bg-red-950/15 text-red-400 rounded-lg hover:bg-red-950/30 transition"
              title="Limpar todas as fichas arquivadas"
            >
              Incinerar Deck
            </button>
          )}
        </div>
      </div>

      {/* Selector layout panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COMPONENT: AI Prompter Form & Manual Adder (Col-5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* AI Generator Box */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-lg">
            <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-2.5 mb-4 flex items-center gap-2 text-amber-500">
              <BrainCircuit className="w-4 h-4 text-amber-500" />
              SOLICITAR GERAÇÃO INTELIGENTE
            </h4>

            <form onSubmit={handleGenerateWithAI} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">Selecione a Matéria Base</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
                >
                  {subjectsList.filter(s => s !== "Geral").map((sub, idx) => (
                    <option key={idx} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">Subtema / Tópico Escolar Específico</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Ex: Leis de Newton, Reações Químicas, Revolta de 1932..."
                    className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-2 text-xs text-zinc-100 placeholder-zinc-650 focus:border-amber-500 focus:outline-none pr-9"
                    disabled={loadingAI}
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center text-zinc-600">
                    <BookOpen className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-[9px] text-zinc-400 font-mono mt-1 leading-relaxed">
                  A inteligência militar recrutada vai estruturar exatamente <strong>4 fichas de revisão cirúrgicas</strong> com perguntas exclusivas que cobram este subtema.
                </p>
              </div>

              {errorMessage && (
                <div className="bg-red-950/20 border border-red-900 text-red-400 p-2.5 rounded-lg text-[11px] font-mono leading-relaxed">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={loadingAI}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 border border-amber-400 text-zinc-950 font-black font-sans text-xs py-2.5 rounded-lg transition duration-200 shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loadingAI ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-zinc-950" />
                    <span>TENENTE IA ESTRUTURANDO MATERIAIS...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 text-zinc-950" />
                    <span>CONVENIAR 4 FICHAS VIA GEMINI IA</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Manual Creator Box */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-lg">
            {!openManualForm ? (
              <button
                onClick={() => handleActionWithBeep(() => setOpenManualForm(true))}
                className="w-full bg-zinc-950 hover:bg-zinc-850/50 border border-zinc-800 text-zinc-300 font-mono text-xs py-2 rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-amber-500" />
                Criar Flashcard Manualmente
              </button>
            ) : (
              <form onSubmit={handleAddNewManualCard} className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2 mb-2">
                  <h5 className="text-[11px] font-bold font-mono text-zinc-300">NOVO FLASHCARD MANUAL</h5>
                  <button 
                    type="button" 
                    onClick={() => handleActionWithBeep(() => setOpenManualForm(false))}
                    className="text-[10px] text-zinc-500 underline"
                  >
                    Cancelar
                  </button>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Matéria</label>
                  <select
                    value={manualSubject}
                    onChange={(e) => setManualSubject(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-850 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none"
                  >
                    {subjectsList.map((sub, idx) => (
                      <option key={idx} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Pergunta (Frente)</label>
                  <textarea
                    required
                    value={manualFront}
                    onChange={(e) => setManualFront(e.target.value)}
                    placeholder="Ex: O que estabelece a segunda lei da termodinâmica?"
                    rows={2}
                    className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1 text-xs text-zinc-100 focus:outline-none resize-none"
                  ></textarea>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Resposta (Verso)</label>
                  <textarea
                    required
                    value={manualBack}
                    onChange={(e) => setManualBack(e.target.value)}
                    placeholder="Ex: Estabelece que o calor flui espontaneamente de corpos quentes para corpos frios..."
                    rows={2}
                    className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1 text-xs text-zinc-100 focus:outline-none resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-olive-900 hover:bg-olive-800 border border-olive-500 text-amber-500 font-bold font-mono text-xs py-1.5 rounded transition"
                >
                  Arquivar Novo Card
                </button>
              </form>
            )}
          </div>

        </div>

        {/* RIGHT COMPONENT: The Interactive Flippable study Deck (Col-7) */}
        <div className="lg:col-span-7 bg-zinc-900 border border-zinc-850 rounded-2xl p-5 shadow-lg flex flex-col min-h-[460px]">
          
          <div className="flex items-center justify-between border-b border-zinc-850 pb-3 mb-4">
            <h4 className="text-sm font-bold font-mono text-zinc-200 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-olive-500" />
              OPERATIVA DE ESTUDO DE FICHAS
            </h4>

            {/* Quick slide tabs */}
            {(progress.flashcards || []).length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleActionWithBeep(() => {
                    setStudyMode("all");
                    setIsFlipped(false);
                  })}
                  className={`px-2 py-0.5 text-[10px] font-mono rounded ${
                    studyMode === "all" ? "bg-zinc-950 border border-zinc-800 text-amber-500 font-bold" : "text-zinc-550"
                  }`}
                >
                  Ver Lista
                </button>
                <button
                  onClick={() => handleActionWithBeep(() => {
                    setStudyMode("quiz");
                    setIsFlipped(false);
                    setCurrentQuizIndex(0);
                  })}
                  className={`px-2 py-0.5 text-[10px] font-mono rounded ${
                    studyMode === "quiz" ? "bg-zinc-950 border border-zinc-805 text-amber-500 font-bold" : "text-zinc-550"
                  }`}
                >
                  Modo Quiz Focado
                </button>
              </div>
            )}
          </div>

          {/* Empty state checking */}
          {!progress.flashcards || progress.flashcards.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-zinc-850 rounded-2xl bg-zinc-950/20">
              <Layers className="w-12 h-12 text-zinc-750 mb-3" />
              <h5 className="text-sm font-mono text-zinc-400">Quartel de Flashcards Limpo!</h5>
              <p className="text-xs text-zinc-550 mt-1 max-w-sm">
                Seu batalhão acadêmico não arquivou fichas de revisão ainda. Escolha uma matéria e elabore um lote via <strong>Gemini IA</strong> para iniciar a rotina Leitner de revisão sistemática.
              </p>
            </div>
          ) : studyMode === "quiz" ? (
            /* ACTIVE MULTIMEDIA PLAY QUIZ DESIGN */
            <div className="flex-1 flex flex-col justify-between">
              
              {/* Quiz progress gauge */}
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                <span>REVISANDO: Ficha {currentQuizIndex + 1} de {(progress.flashcards || []).length}</span>
                <span className="text-amber-500 font-bold">Modo Combate Ativo ★</span>
              </div>

              {/* FLIPPABLE GRAPHICAL CANVAS OBJECT */}
              <div className="my-6">
                {currentQuizCard && (
                  <div 
                    onClick={() => handleActionWithBeep(() => setIsFlipped(!isFlipped))}
                    className="cursor-pointer select-none perspective bg-zinc-950 border border-zinc-800 hover:border-olive-600 rounded-3xl p-6 md:p-8 min-h-[220px] flex flex-col items-center justify-center text-center relative group shadow-2xl transition duration-300"
                  >
                    {!isFlipped ? (
                      /* FRONT FACE */
                      <div className="space-y-3 w-full">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-amber-500 font-bold">
                          {currentQuizCard.subject} - FRENTE
                        </span>
                        <h4 className="text-base md:text-lg font-bold text-zinc-100 tracking-tight leading-relaxed max-w-md mx-auto">
                          {currentQuizCard.front}
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-mono pt-4 flex items-center justify-center gap-1">
                          <RotateCw className="w-3 h-3 text-amber-500 animate-spin" style={{ animationDuration: "3s" }} /> 
                          Clique em qualquer ponto do card para virar o verso.
                        </p>
                      </div>
                    ) : (
                      /* BACK FACE */
                      <div className="space-y-3 w-full">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/20 border border-amber-900 text-amber-500 font-bold">
                          {currentQuizCard.subject} - VERSO (RESPOSTA)
                        </span>
                        <h4 className="text-xs md:text-sm text-zinc-200 tracking-wide font-mono text-left bg-zinc-900 border border-zinc-850 p-4 rounded-xl leading-relaxed whitespace-pre-line max-w-lg mx-auto">
                          {currentQuizCard.back}
                        </h4>
                        <p className="text-[10px] text-amber-500 font-bold font-mono">
                          Compreendeu o conceito? Atribua o grau de memorização Leitner abaixo:
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Grading Buttons Deck */}
              {currentQuizCard && isFlipped && (
                <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-2xl space-y-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase text-center block tracking-wider">Classificação de Retenção Leitner</span>
                  
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      onClick={() => handleRateCard(currentQuizCard.id, "hard")}
                      className="bg-red-950/25 hover:bg-red-950/45 border border-red-900/60 rounded-xl py-2 text-xs font-mono font-bold text-red-400 transition"
                      title="Quase não lembrei, precisa de revisão prioritária imediata."
                    >
                      ⚠️ Difícil (Errei)
                    </button>
                    <button
                      onClick={() => handleRateCard(currentQuizCard.id, "medium")}
                      className="bg-amber-950/25 hover:bg-amber-950/45 border border-amber-900/60 rounded-xl py-2 text-xs font-mono font-bold text-amber-500 transition"
                      title="Lembrei mas hesitei bastante antes de virar o card."
                    >
                      Média
                    </button>
                    <button
                      onClick={() => handleRateCard(currentQuizCard.id, "easy")}
                      className="bg-emerald-950/25 hover:bg-emerald-950/45 border border-emerald-900/60 rounded-xl py-2 text-xs font-mono font-bold text-emerald-400 transition"
                      title="Lembrei perfeitamente, resposta foi rápida."
                    >
                      ✓ Fácil (Acertei!)
                    </button>
                  </div>
                </div>
              )}

              {/* Navigation manual triggers */}
              <div className="flex items-center justify-between border-t border-zinc-850 pt-3 mt-4 text-xs">
                <button
                  disabled={currentQuizIndex === 0}
                  onClick={() => handleActionWithBeep(() => {
                    setCurrentQuizIndex(prev => prev - 1);
                    setIsFlipped(false);
                  })}
                  className="px-2 py-1 bg-zinc-950 border border-zinc-850 rounded-lg hover:bg-zinc-850 text-zinc-400 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 font-mono text-[10px]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Anterior
                </button>

                <span className="font-mono text-zinc-500">Mudar manualmente</span>

                <button
                  disabled={currentQuizIndex === (progress.flashcards || []).length - 1}
                  onClick={() => handleActionWithBeep(() => {
                    setCurrentQuizIndex(prev => prev + 1);
                    setIsFlipped(false);
                  })}
                  className="px-2 py-1 bg-zinc-950 border border-zinc-850 rounded-lg hover:bg-zinc-850 text-zinc-400 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 font-mono text-[10px]"
                >
                  Próxima <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ) : (
            /* ALL CARDS VISUAL SHEET LIST */
            <div className="flex-1 flex flex-col justify-between">
              
              <div className="space-y-3.5 overflow-y-auto max-h-[350px] pr-1 flex-1">
                {(progress.flashcards || []).map((card) => (
                  <div 
                    key={card.id}
                    className="bg-zinc-950 border border-zinc-850 rounded-xl p-3 flex flex-col space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-zinc-900 pb-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-amber-500 font-bold font-mono text-[9px] uppercase">
                        {card.subject}
                      </span>
                      
                      {/* Rating pill indicators */}
                      <span className={`text-[8px] font-bold font-mono px-1 rounded uppercase bg-zinc-900 border ${
                        card.difficultyRating === "easy" 
                          ? "border-emerald-950 text-emerald-400" 
                          : card.difficultyRating === "medium" 
                          ? "border-amber-950 text-amber-500" 
                          : card.difficultyRating === "hard" 
                          ? "border-red-950 text-red-500 font-bold animate-pulse" 
                          : "border-zinc-800 text-zinc-500"
                      }`}>
                        {card.difficultyRating === "unrated" ? "Sem Revisar" : `Revisado: ${card.difficultyRating}`}
                      </span>
                    </div>

                    <div>
                      <h5 className="text-xs font-bold text-zinc-150 font-mono">FRENTE: {card.front}</h5>
                      <p className="text-[11px] text-zinc-450 mt-1 font-sans italic border-l-2 border-zinc-800 pl-2">
                        VERSO: {card.back}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-mono text-zinc-550 pt-1">
                      <span>Total revisado: <strong>{card.reviewsCount} vezes</strong></span>
                      <span className="text-amber-500 flex items-center gap-0.5">Cadete Central 🎖️</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Start Quiz CTA trigger */}
              <div className="pt-4 border-t border-zinc-850 mt-4">
                <button
                  onClick={() => handleActionWithBeep(() => {
                    setStudyMode("quiz");
                    setIsFlipped(false);
                    setCurrentQuizIndex(0);
                  })}
                  className="w-full bg-gradient-to-r from-olive-850 to-olive-500 hover:from-olive-750 hover:to-amber-550 border border-amber-500 text-zinc-950 font-black text-xs py-2.5 rounded-lg transition text-center shadow"
                >
                  INICIAR SESSÃO DE REPASSES LEITNER NOMINAL (QUIZ)
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
