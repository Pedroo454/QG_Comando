import React, { useState, useMemo } from "react";
import { CadetProgress, Doubt, PriorityType } from "../types";
import { AlertCircle, HelpCircle, CheckCircle, Search, Star, MessageSquarePlus, RefreshCw, BookOpen, UserCheck, ShieldAlert, Award } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface DoubtsViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function DoubtsView({ progress, soundOn, onSaveProgress }: DoubtsViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("Matemática");
  const [priority, setPriority] = useState<PriorityType>("medium");

  const [filterSubject, setFilterSubject] = useState("Todos");
  const [filterState, setFilterState] = useState<"all" | "pending" | "resolved">("all");

  // Manual resolution state
  const [resolvingDoubtId, setResolvingDoubtId] = useState<string | null>(null);
  const [manualAnswer, setManualAnswer] = useState("");

  // AI Assistant active simulation State
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiExplainPayload, setAiExplainPayload] = useState<any | null>(null);
  const [selectedAIAnswer, setSelectedAIAnswer] = useState<number | null>(null);
  const [showAIExplanationDetailed, setShowAIExplanationDetailed] = useState(false);
  const [activeExplainDoubtTopic, setActiveExplainDoubtTopic] = useState("");

  const subjectsList = [
    "Matemática", "Física", "Química", "Português", 
    "Redação", "Inglês", "História", "Geografia", "Filosofia e Sociologia", "Outros"
  ];

  const priorityColors = {
    low: "text-zinc-550 border-zinc-800 bg-zinc-950",
    medium: "text-amber-500 border-amber-950 bg-amber-950/10",
    high: "text-red-500 border-red-950 bg-red-950/10 font-black"
  };

  // Add a manual Doubt
  const handleAddDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const newDoubt: Doubt = {
      id: "doubt_" + Date.now(),
      subject,
      question: question.trim(),
      resolved: false,
      priority,
      date: "2026-05-22"
    };

    const updatedDoubts = [...(progress.doubts || []), newDoubt];
    onSaveProgress({
      ...progress,
      doubts: updatedDoubts
    });

    setQuestion("");
    if (soundOn) playMartialBeep("success");
  };

  // Triggers Gemini explanation + mock question based on doubt
  const handleAskAIExplanation = async (doubt: Doubt) => {
    setLoadingAI(true);
    setAiExplainPayload(null);
    setSelectedAIAnswer(null);
    setShowAIExplanationDetailed(false);
    setActiveExplainDoubtTopic(doubt.question);

    try {
      const response = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: doubt.question, subject: doubt.subject })
      });

      const data = await response.json();
      if (data.success && data.payload) {
        setAiExplainPayload(data.payload);
        if (soundOn) playMartialBeep("success");

        // Automatically resolve the doubt and save the explanation back as the answers
        const updatedDoubts = (progress.doubts || []).map(d => {
          if (d.id === doubt.id) {
            return {
              ...d,
              resolved: true,
              answer: `EXPLICADO POR INTELIGÊNCIA ARTIFICIAL:\n\n${data.payload.explanation}`
            };
          }
          return d;
        });

        onSaveProgress({
          ...progress,
          doubts: updatedDoubts
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAI(false);
    }
  };

  // Manual resolution submit
  const handleResolveDoubtManually = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualAnswer.trim() || !resolvingDoubtId) return;

    const updatedDoubts = (progress.doubts || []).map(d => {
      if (d.id === resolvingDoubtId) {
        return {
          ...d,
          resolved: true,
          answer: manualAnswer.trim()
        };
      }
      return d;
    });

    onSaveProgress({
      ...progress,
      doubts: updatedDoubts
    });

    setManualAnswer("");
    setResolvingDoubtId(null);
    if (soundOn) playMartialBeep("success");
  };

  // Filter doubts list
  const filteredDoubts = useMemo(() => {
    let list = progress.doubts || [];
    
    // Sort unresolved and high priority first
    const sorted = [...list].sort((a,b) => {
      if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
      if (a.priority !== b.priority) {
        if (a.priority === "high") return -1;
        if (b.priority === "high") return 1;
        if (a.priority === "medium") return -1;
        return 1;
      }
      return b.date.localeCompare(a.date);
    });

    return sorted.filter(d => {
      const matchSub = filterSubject === "Todos" || d.subject === filterSubject;
      const matchState = filterState === "all" || 
                        (filterState === "pending" && !d.resolved) ||
                        (filterState === "resolved" && d.resolved);
      return matchSub && matchState;
    });
  }, [progress, filterSubject, filterState]);

  return (
    <div className="space-y-6" id="doubts-view">
      
      {/* 1. Header controls tab */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold font-sans text-zinc-100 flex items-center gap-2">
            <HelpCircle className="text-amber-500 w-5 h-5" />
            Bloco de Dúvidas & Plantão de Doutrina
          </h3>
          <p className="text-xs text-zinc-400 font-mono">
            Redija suas inquietações conceituais e recrute o Tenente IA para destrinchar o tema com exercícios.
          </p>
        </div>

        {/* Counter pending */}
        <div className="text-xs bg-zinc-950 border border-zinc-850 text-zinc-450 px-3.5 py-1.5 rounded-xl font-mono">
          Dúvidas Pendentes: <strong className="text-red-400">{(progress.doubts || []).filter(d => !d.resolved).length}</strong> / {(progress.doubts || []).length}
        </div>
      </div>

      {/* Grid of filing form & Interactive lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Filing form (Col-5) */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-805 rounded-2xl p-4 shadow-lg h-fit space-y-4">
          <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-2.5 mb-1 flex items-center gap-1.5">
            <MessageSquarePlus className="w-4 h-4 text-olive-500" />
            PROTOCOLAR NOVA DÚVIDA
          </h4>

          <form onSubmit={handleAddDoubt} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">Questão / Conceito Obscuro</label>
              <textarea
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ex: Como funciona o teorema do trabalho-energia cinética em plano inclinado com atrito?"
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-2 text-xs text-zinc-100 placeholder-zinc-650 focus:border-amber-500 focus:outline-none resize-none leading-relaxed"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">Matéria Relacionada</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
                >
                  {subjectsList.map((sub, idx) => (
                    <option key={idx} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">Prioridade Operacional</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityType)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
                >
                  <option value="low">Baixa (Revisar nas folgas)</option>
                  <option value="medium">Média (Amanhã de manhã)</option>
                  <option value="high">Alta (Urgência Crítica)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-olive-850 to-olive-500 hover:from-olive-750 hover:to-amber-550 border border-amber-500 text-zinc-950 font-bold font-mono text-xs py-2 rounded transition shadow"
            >
              Registrar Dúvida Militar
            </button>
          </form>

          {/* Active resolving sub-entry form if checked */}
          {resolvingDoubtId && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-3 mt-4">
              <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5">
                <span className="text-[9px] font-mono text-zinc-400 uppercase">RESPONDER DÚVIDA MANUALMENTE</span>
                <button 
                  onClick={() => handleActionWithBeep(() => setResolvingDoubtId(null))}
                  className="text-zinc-500 underline text-[10px]"
                >
                  Recuar
                </button>
              </div>

              <form onSubmit={handleResolveDoubtManually} className="space-y-2">
                <textarea
                  required
                  rows={2}
                  value={manualAnswer}
                  onChange={(e) => setManualAnswer(e.target.value)}
                  placeholder="Escreva aqui a resposta detalhada explicativa do assunto..."
                  className="w-full bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none resize-none leading-relaxed"
                ></textarea>
                <button
                  type="submit"
                  className="w-full bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono text-xs py-1 rounded hover:bg-emerald-900 transition"
                >
                  Salvar Resposta e Arquivar
                </button>
              </form>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Doubt Sheet log list (Col-7) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Filters shelf */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-zinc-450 uppercase">Filtrar:</span>
              
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="bg-zinc-950 border border-zinc-850 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="Todos">Todas as Matérias</option>
                {subjectsList.map((sub, idx) => (
                  <option key={idx} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-1">
              {(["all", "pending", "resolved"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => handleActionWithBeep(() => setFilterState(st))}
                  className={`px-3 py-1 text-[10px] font-mono border rounded-lg transition ${
                    filterState === st
                      ? "bg-olive-950 border-olive-550 text-amber-500 font-bold"
                      : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:bg-zinc-850"
                  }`}
                >
                  {st === "all" ? "Todas" : st === "pending" ? "Pendentes" : "Resolvidas"}
                </button>
              ))}
            </div>
          </div>

          {/* Core dynamic Doubts items stack */}
          {filteredDoubts.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-805 rounded-2xl p-10 text-center text-zinc-500">
              <CheckCircle className="w-12 h-12 text-zinc-700 mx-auto mb-2" />
              <p className="text-sm font-mono">Nenhuma dúvida categorizada nesta seção.</p>
              <p className="text-xs text-zinc-600 mt-1">Sua base doutrinária está sem pendências ativas.</p>
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredDoubts.map((d) => (
                <div
                  key={d.id}
                  className={`bg-zinc-900 border rounded-xl p-4 flex flex-col space-y-3 transition ${
                    d.resolved ? "border-zinc-850 opacity-80" : "border-zinc-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-zinc-850 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-805 text-amber-500 font-bold font-mono text-[9px] uppercase">
                        {d.subject}
                      </span>
                      <span className={`text-[8px] font-bold font-mono px-1 border rounded uppercase ${priorityColors[d.priority]}`}>
                        {d.priority === "high" ? "🚨 Alta urgência" : d.priority === "medium" ? "Média" : "Baixa"}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono text-zinc-500 select-none">{d.date}</span>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-zinc-150 font-mono flex items-start gap-1.5">
                      <HelpCircle className="w-4 h-4 text-zinc-500 mt-0.5 flex-shrink-0" />
                      <span>{d.question}</span>
                    </h5>

                    {d.answer ? (
                      <div className="mt-2.5 bg-zinc-950/75 border border-zinc-850 rounded-lg p-3 text-[11px] font-mono text-zinc-350 whitespace-pre-line leading-relaxed">
                        <span className="text-amber-500 font-bold block border-b border-zinc-900 pb-1 mb-1.5 font-sans leading-none">✓ Resposta doutrinária registrada:</span>
                        {d.answer}
                      </div>
                    ) : (
                      <p className="text-[10px] text-red-400 font-mono italic mt-1 bg-red-950/5 border border-red-950/15 p-1 rounded px-2 w-fit">
                        ★ Aguardando esclarecimentos de patrulha.
                      </p>
                    )}
                  </div>

                  {/* Actions Area */}
                  {!d.resolved && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleActionWithBeep(() => {
                          setResolvingDoubtId(d.id);
                          setManualAnswer("");
                        })}
                        className="px-2.5 py-1 text-[10px] font-mono rounded bg-zinc-950 border border-zinc-800 hover:bg-zinc-850 text-zinc-400 text-right"
                      >
                        Responder Manualmente
                      </button>
                      
                      <button
                        onClick={() => handleActionWithBeep(() => handleAskAIExplanation(d))}
                        className="px-3 py-1 text-[10px] font-mono rounded bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 font-semibold"
                      >
                        Esclarecer com Gemini IA 🧠
                      </button>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}

          {/* AI PANEL RESULT SHEET: Tenente IA Explica */}
          {loadingAI && (
            <div className="bg-zinc-950 border border-amber-500 rounded-2xl p-5 flex flex-col items-center justify-center text-center space-y-4">
              <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
              <div>
                <h5 className="text-sm font-bold text-zinc-200">TENENTE IA CONSULTANDO MANUAIS ACADÊMICOS...</h5>
                <p className="text-xs text-zinc-500 font-mono mt-0.5">Aguarde a elaboração do briefing teórico e exercício inédito.</p>
              </div>
            </div>
          )}

          {aiExplainPayload && !loadingAI && (
            <div className="bg-zinc-950 border border-amber-500/80 rounded-2xl p-4.5 space-y-4 shadow-2xl relative" id="ai-explanation-detailed">
              
              {/* Badge label */}
              <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                <span className="text-xs font-black text-amber-500 font-mono tracking-wider flex items-center gap-1.5 uppercase">
                  <Award className="w-4 h-4 fill-amber-500" />
                  Instrução Ativa do Tenente Acadêmico
                </span>
                <button
                  onClick={() => handleActionWithBeep(() => setAiExplainPayload(null))}
                  className="text-zinc-550 hover:text-zinc-350 text-xs font-mono"
                >
                  Fechar Painel
                </button>
              </div>

              {/* Motivational Banner */}
              <div className="bg-amber-500/10 border-l-2 border-amber-500 p-3 rounded-r-xl italic text-xs font-medium text-amber-400">
                &ldquo;{aiExplainPayload.motivationalHeader}&rdquo;
              </div>

              {/* Core theoretical Explanation text */}
              <div>
                <h5 className="text-xs font-bold text-zinc-150 uppercase font-mono tracking-wide">Briefing de Instrução (Tema: {activeExplainDoubtTopic})</h5>
                <div className="mt-1.5 text-xs text-zinc-350 font-mono whitespace-pre-line leading-relaxed bg-zinc-900 border border-zinc-850 p-3.5 rounded-xl max-h-[170px] overflow-y-auto">
                  {aiExplainPayload.explanation}
                </div>
              </div>

              {/* Dynamic Injected Mock Question */}
              <div className="border-t border-zinc-900 pt-3.5">
                <h5 className="text-xs font-bold text-amber-500 uppercase font-mono tracking-wide flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  Exercício Inédito de Fixação de Patrulha
                </h5>
                <p className="text-xs text-zinc-200 font-semibold mt-2 font-mono bg-zinc-900 border border-zinc-900 p-3 rounded-lg leading-relaxed">
                  {aiExplainPayload.exercise.questionText}
                </p>

                {/* 4 Choices checklist */}
                <div className="grid grid-cols-1 gap-2 mt-3">
                  {aiExplainPayload.exercise.options.map((opt: string, optIdx: number) => {
                    const isSelected = selectedAIAnswer === optIdx;
                    const isCorrect = optIdx === aiExplainPayload.exercise.correctOptionIndex;

                    let buttonStyle = "bg-zinc-900 border-zinc-850 text-zinc-300 hover:border-zinc-750";
                    if (selectedAIAnswer !== null) {
                      if (isCorrect) {
                        buttonStyle = "bg-emerald-950/40 border-emerald-555 text-emerald-400 font-bold";
                      } else if (isSelected) {
                        buttonStyle = "bg-red-950/40 border-red-555 text-red-400 font-bold";
                      } else {
                        buttonStyle = "bg-zinc-950 border-zinc-900 opacity-40 text-zinc-500";
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={selectedAIAnswer !== null}
                        onClick={() => handleActionWithBeep(() => {
                          setSelectedAIAnswer(optIdx);
                          setShowAIExplanationDetailed(true);
                          if (optIdx === aiExplainPayload.exercise.correctOptionIndex) {
                            if (soundOn) playMartialBeep("success");
                          } else {
                            if (soundOn) playMartialBeep("fail");
                          }
                        })}
                        className={`text-xs text-left p-2.5 rounded-xl border transition flex items-start gap-2 ${buttonStyle}`}
                      >
                        <span className="font-bold uppercase text-[10px] bg-zinc-950 border border-zinc-800 px-1.5 py-0.5 rounded text-amber-500 font-mono">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Interactive feedback details */}
                {showAIExplanationDetailed && (
                  <div className="mt-3.5 bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-[11px] font-mono text-zinc-350 leading-relaxed">
                    <span className="font-bold text-amber-500 block mb-0.5 text-xs font-sans">
                      {selectedAIAnswer === aiExplainPayload.exercise.correctOptionIndex 
                        ? "🎯 Alvo Abatido! Gabarito Correto." 
                        : "🚨 Desvio de Rota! Erro de papiro."}
                    </span>
                    {aiExplainPayload.exercise.correctionDetail}
                  </div>
                )}

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
