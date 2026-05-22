import React, { useState, useEffect, useMemo } from "react";
import { CadetProgress, Essay } from "../types";
import { PenTool, Timer, RefreshCw, Award, ClipboardCheck, Trash2, Library, BookOpen, AlertTriangle, ShieldCheck } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface EssayViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function EssayView({ progress, soundOn, onSaveProgress }: EssayViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  const essayThemes = [
    "A importância do desenvolvimento tecnológico e cibernético para a soberania do Brasil",
    "O papel histórico e atual das Forças Armadas na integração social e saneamento de fronteiras",
    "A formação ética e o civismo do jovem brasileiro na contemporaneidade",
    "Cerrado e Amazônia: a segurança territorial frente aos interesses de exploração e crimes ambientais",
    "Os desafios da infraestrutura e logística de transportes para o escoamento agroindustrial"
  ];

  const [selectedTheme, setSelectedTheme] = useState(essayThemes[0]);
  const [essayTitle, setEssayTitle] = useState("");
  const [content, setContent] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Chronometer logic state
  const [timeSeconds, setTimeSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Active loaded review
  const [viewingEssayId, setViewingEssayId] = useState<string | null>(null);

  // Stop watch effect
  useEffect(() => {
    let interval: any = null;
    if (timerActive) {
      interval = setInterval(() => {
        setTimeSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const wordsCount = useMemo(() => {
    const text = content.trim();
    if (!text) return 0;
    return text.split(/\s+/).length;
  }, [content]);

  const formatTimer = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Submit and trigger Gemini Correction api
  const handleEvaluateWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !essayTitle.trim()) {
      setErrorMessage("Informe o título e finalize a redação antes de solicitar a correção da banca.");
      return;
    }

    if (wordsCount < 30) {
      setErrorMessage("Redação curta demais! Redações com menos de 30 palavras recebem desqualificação imediata por insuficiência textual (Nota Zero).");
      return;
    }

    setLoadingAI(true);
    setErrorMessage("");
    setTimerActive(false); // Stop stopwatch

    try {
      const response = await fetch("/api/ai/essay/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: selectedTheme, content: content.trim() })
      });

      const data = await response.json();
      if (data.success && data.feedback) {
        
        const newEssay: Essay = {
          id: "essay_" + Date.now(),
          title: essayTitle.trim(),
          theme: selectedTheme,
          content: content.trim(),
          wordsCount,
          timeSpentSeconds: timeSeconds,
          date: "2026-05-22",
          feedback: data.feedback
        };

        const updatedEssays = [...(progress.essays || []), newEssay];
        onSaveProgress({
          ...progress,
          essays: updatedEssays
        });

        // Set viewing target to newly generated redacao
        setViewingEssayId(newEssay.id);
        
        // Reset editor form
        setEssayTitle("");
        setContent("");
        setTimeSeconds(0);
        
        if (soundOn) {
          playMartialBeep("trumpet"); // Victorious horn
        }
      } else {
        setErrorMessage(data.error || "A rádio-banca não conseguiu estabelecer transmissão com o quartel corretor. Tente novamente.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Erro de telecomunicações militares: impossível receber parecer da banca de redação.");
    } finally {
      setLoadingAI(false);
    }
  };

  // Delete essay
  const handleDeleteEssay = (essayId: string) => {
    if (window.confirm("Soldado, confirma a expurgação definitiva deste parecer e rascunho de redação?")) {
      const updatedList = (progress.essays || []).filter(e => e.id !== essayId);
      onSaveProgress({
        ...progress,
        essays: updatedList
      });
      if (viewingEssayId === essayId) {
        setViewingEssayId(null);
      }
      if (soundOn) playMartialBeep("fail");
    }
  };

  const selectedViewingEssay = useMemo(() => {
    const list = progress.essays || [];
    return list.find(e => e.id === viewingEssayId) || null;
  }, [progress, viewingEssayId]);

  return (
    <div className="space-y-6" id="essays-container">
      
      {/* 1. Header controls tab */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold font-sans text-zinc-100 flex items-center gap-2">
            <PenTool className="text-amber-500 w-5 h-5 animate-pulse" />
            Divisão de Produção Textual & Redação
          </h3>
          <p className="text-xs text-zinc-400 font-mono">
            Redija textos em condições reais de prova usando o cronômetro oficial e receba notas e feedbacks de competência via IA.
          </p>
        </div>

        {/* Counter of previous grades */}
        <div className="bg-zinc-950 border border-olive-900 px-3.5 py-1.5 rounded-xl text-xs font-mono">
          Doutrinas Avaliadas: <strong className="text-amber-500">{(progress.essays || []).length}</strong> redações
        </div>
      </div>

      {viewingEssayItemMap()}

      {/* Grid structure panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Terminal draft area (Col-7) */}
        <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 shadow-lg flex flex-col space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-850 pb-3">
            <h4 className="text-xs font-bold font-mono text-zinc-350 tracking-wider flex items-center gap-1.5">
              <Library className="w-4 h-4 text-olive-500" />
              FOLHA DE RASCUNHO OFICIAL (TÁTICO)
            </h4>
            
            {/* Clock Widget */}
            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-850 px-2.5 py-1 rounded-md font-mono text-xs text-zinc-300">
              <Timer className={`w-3.5 h-3.5 ${timerActive ? "text-amber-500 animate-spin" : "text-zinc-650"}`} style={{ animationDuration: "5s" }} />
              <span>{formatTimer(timeSeconds)}</span>
              <div className="flex gap-1.5 ml-2">
                <button
                  type="button"
                  onClick={() => handleActionWithBeep(() => setTimerActive(!timerActive))}
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${timerActive ? "bg-red-950 text-red-400" : "bg-emerald-950 text-emerald-400"}`}
                >
                  {timerActive ? "PAUSAR" : "INICIAR"}
                </button>
                <button
                  type="button"
                  onClick={() => handleActionWithBeep(() => {
                    setTimerActive(false);
                    setTimeSeconds(0);
                  })}
                  className="text-[9px] bg-zinc-850 text-zinc-400 px-1 rounded hover:bg-zinc-800"
                >
                  ZERAR
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleEvaluateWithAI} className="space-y-4.5">
            {/* Theme selection */}
            <div>
              <label className="text-[10px] font-mono text-zinc-405 uppercase tracking-wider block mb-1">Selecione o Tema de Trabalho</label>
              <select
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
              >
                {essayThemes.map((th, idx) => (
                  <option key={idx} value={th}>Tema {idx + 1}: {th.substring(0, 50)}...</option>
                ))}
              </select>
              <span className="text-[9px] text-zinc-455 font-mono block mt-1 bg-zinc-950 p-2 rounded border border-zinc-900 leading-relaxed">
                Tema de Apoio: <strong>&ldquo;{selectedTheme}&rdquo;</strong>
              </span>
            </div>

            {/* Title field */}
            <div>
              <label className="text-[10px] font-mono text-zinc-405 uppercase tracking-wider block mb-1">Título da Redação</label>
              <input
                type="text"
                required
                value={essayTitle}
                onChange={(e) => setEssayTitle(e.target.value)}
                placeholder="Ex: A Engenharia de Defesa como Escudo de Soberania Nacional"
                className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-2 text-xs text-zinc-100 placeholder-zinc-650 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* Content Textbox */}
            <div>
              <label className="text-[10px] font-mono text-zinc-405 uppercase tracking-wider block mb-1">Redija do seu texto aqui (Mínimo recomendado 150 palavras, máx 500)</label>
              <textarea
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Introdução na norma culta, contextualização do tema histórico...\n\nDesenvolvimento dos argumentos de defesa e soberania...\n\nProposta tática de intervenção detalhada no fechamento..."
                rows={12}
                className="w-full bg-zinc-950 border border-zinc-850 rounded p-4 font-mono text-xs text-zinc-100 focus:border-olive-600 focus:outline-none leading-relaxed resize-y"
              ></textarea>
            </div>

            {/* Counter display metrics */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl">
              <div className="flex items-center gap-1 text-zinc-400">
                <AlertTriangle className={`w-3.5 h-3.5 ${wordsCount >= 100 && wordsCount <= 500 ? "text-emerald-400" : "text-amber-500"}`} />
                <span>Total Escrito: <strong>{wordsCount} palavras</strong></span>
              </div>

              <div className="text-zinc-550 list-none leading-none">
                {wordsCount < 100 ? (
                  <span className="text-red-400 text-[10px]">Abaixo do mínimo recomendado (150-450)</span>
                ) : wordsCount > 450 ? (
                  <span className="text-amber-550 text-[10px]">Muito longo! Atente-se à prolixidade</span>
                ) : (
                  <span className="text-emerald-400 text-[10px] font-bold">✓ Densidade de palavras excelente</span>
                )}
              </div>
            </div>

            {errorMessage && (
              <div className="bg-red-950/20 border border-red-900 text-red-400 p-3 rounded-lg text-xs font-mono leading-relaxed">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loadingAI}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 border border-amber-400 text-zinc-950 font-black font-sans text-xs py-2.5 rounded-lg transition duration-150 shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loadingAI ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-zinc-950" />
                  <span>BANCA RETORNANDO PARECER TÁTICO...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-zinc-950" />
                  <span>CONVOCAR BANCA GEMINI PARA CORREÇÃO</span>
                </>
              )}
            </button>

          </form>

        </div>

        {/* RIGHT COLUMN: Graded Essays Archive log (Col-5) */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-lg flex flex-col h-fit">
          <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-2 mb-3.5 flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-amber-500" />
            REGISTRO HISTÓRICO DE PARECERES
          </h4>

          {!progress.essays || progress.essays.length === 0 ? (
            <div className="text-center py-10 text-zinc-550 bg-zinc-950/25 border border-dashed border-zinc-850 rounded-xl">
              <BookOpen className="w-10 h-10 text-zinc-800 mx-auto mb-2 animate-pulse" />
              <p className="text-xs font-mono">Quartel de ensaio limpo!</p>
              <p className="text-[10px] mt-0.5 text-zinc-600">Dispare um texto e acione a IA para classificar o seu rendimento.</p>
            </div>
          ) : (
            <div className="space-y-2.5 overflow-y-auto max-h-[480px] pr-1">
              {[...(progress.essays || [])].reverse().map((es) => {
                const isActiveViewing = viewingEssayId === es.id;
                
                return (
                  <div
                    key={es.id}
                    className={`bg-zinc-950 border rounded-xl p-3 flex flex-col space-y-2.5 hover:border-olive-600 cursor-pointer transition ${
                      isActiveViewing ? "border-amber-500 shadow shadow-amber-500/5 bg-zinc-900" : "border-zinc-855"
                    }`}
                    onClick={() => handleActionWithBeep(() => setViewingEssayId(es.id))}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <h5 className="text-xs font-bold text-zinc-150 truncate leading-tight">{es.title}</h5>
                        <p className="text-[9px] text-zinc-500 font-mono mt-0.5 truncate max-w-[170px]" title={es.theme}>{es.theme}</p>
                      </div>

                      {/* Final Score badge */}
                      <span className="text-xs font-black font-mono text-amber-500 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded whitespace-nowrap">
                        {es.feedback?.score || 0} pts
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-mono text-zinc-550 border-t border-zinc-900 pt-1.5">
                      <span>Tempo: {formatTimer(es.timeSpentSeconds || 0)}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-600">Por: {es.date}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEssay(es.id);
                          }}
                          className="text-zinc-650 hover:text-red-400 transition"
                          title="Excluir Pasta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  );

  // Expanded sub-panel displaying detailed grades of selected essay
  function viewingEssayItemMap() {
    if (!selectedViewingEssay) return null;

    return (
      <div className="bg-zinc-950 border-2 border-amber-500/70 p-5 rounded-2xl space-y-4 shadow-2xl relative" id="active-essay-evaluator-card">
        
        {/* Header bar controls */}
        <div className="flex items-center justify-between border-b border-zinc-850 pb-2.5">
          <div>
            <span className="text-[10px] font-mono text-amber-500 font-extrabold uppercase tracking-wide">PARECER OPERATIVO DA REAÇÃO TEXTUAL</span>
            <h4 className="text-sm font-bold text-zinc-100">{selectedViewingEssay.title}</h4>
          </div>
          <button
            onClick={() => handleActionWithBeep(() => setViewingEssayId(null))}
            className="text-zinc-500 hover:text-zinc-350 underline text-xs font-mono"
          >
            Ocultar Detalhes
          </button>
        </div>

        {/* Score blocks */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          
          {/* General numeric score (Col-4) */}
          <div className="md:col-span-4 bg-gradient-to-br from-zinc-900 to-olive-950 border border-amber-500/30 rounded-2xl p-4.5 text-center flex flex-col items-center justify-center">
            <span className="text-[10px] font-mono text-zinc-400 uppercase">NOTA CONSOLIDADA BANCA</span>
            <span className="text-4xl font-sans font-black tracking-tighter text-amber-500 mt-1">
              {selectedViewingEssay.feedback?.score} <span className="text-xs font-semibold text-zinc-450 uppercase font-mono">/1000</span>
            </span>
            <span className="text-[9px] font-mono text-zinc-500 block mt-1.5 leading-none">Critério ENEM/EsPCEx Aplicado</span>
          </div>

          {/* Comment description block (Col-8) */}
          <div className="md:col-span-8 bg-zinc-900 border border-zinc-805 rounded-2xl p-4 text-xs font-mono text-zinc-350 leading-relaxed max-h-[140px] overflow-y-auto">
            <span className="text-[10px] font-bold text-amber-550 block mb-1">Instrução Geral Corretor Militar:</span>
            &ldquo;{selectedViewingEssay.feedback?.comment}&rdquo;
          </div>

        </div>

        {/* Competencies detail graph bars */}
        <div className="border-t border-zinc-900 pt-4.5 space-y-4">
          <h5 className="text-xs font-bold text-zinc-200 uppercase font-mono tracking-wide">AVALIAÇÃO ANALÍTICA POR COMPETÊNCIAS EXIGIDAS</h5>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedViewingEssay.feedback?.details.map((comp, idx) => {
              const scorePercent = (comp.score / 200) * 100;

              return (
                <div key={idx} className="bg-zinc-900/70 border border-zinc-850/80 p-3.5 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-zinc-300 font-mono text-xs text-left truncate max-w-[180px]" title={comp.competence}>
                      {comp.competence}
                    </span>
                    <span className="text-amber-500 font-mono bg-zinc-950 border border-zinc-850 px-1.5 py-0.5 rounded leading-none">
                      {comp.score} / 200
                    </span>
                  </div>

                  {/* Colored indicator bar */}
                  <div className="h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850 relative">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${comp.score >= 160 ? "from-emerald-600 to-emerald-450" : comp.score >= 120 ? "from-olive-850 to-amber-500" : "from-red-650 to-red-450"}`}
                      style={{ width: `${scorePercent}%` }}
                    ></div>
                  </div>

                  <p className="text-[10px] text-zinc-450 font-mono leading-relaxed italic block pt-1 border-t border-zinc-950">
                    {comp.feedback}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Read original Text Draft popup inside viewing details */}
        <div className="bg-zinc-900 border border-zinc-850 p-4.5 rounded-2xl mt-4">
          <span className="text-[10px] font-mono text-zinc-400 block mb-1">RASCUNHO PRODUZIDO EM CONSOLE:</span>
          <p className="text-xs text-zinc-300 font-mono bg-zinc-950 border border-zinc-900 p-3 rounded-lg leading-relaxed whitespace-pre-line select-all">
            {selectedViewingEssay.content}
          </p>
        </div>

      </div>
    );
  }
}
