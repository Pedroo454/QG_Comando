import React, { useState, useMemo } from "react";
import { CadetProgress, StudyLog } from "../types";
import { Clock, BookOpen, AlertCircle, Star, ThumbsUp, History, ClipboardList, Trash2, ShieldCheck } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface StudiesViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function StudiesView({ progress, soundOn, onSaveProgress }: StudiesViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  const [subject, setSubject] = useState("Matemática");
  const [topic, setTopic] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [productivity, setProductivity] = useState(4);
  const [notes, setNotes] = useState("");

  const subjectsList = [
    "Matemática", "Física", "Química", "Português", 
    "Redação", "Inglês", "História", "Geografia", "Filosofia e Sociologia"
  ];

  // Calculate studies done today (May 22, 2026)
  const statsToday = useMemo(() => {
    const todayStr = "2026-05-22"; // Static system local clock date
    const logs = progress.studyLogs || [];
    const todayLogs = logs.filter(l => l.date === todayStr);
    const todayMinutes = todayLogs.reduce((acc, log) => acc + log.durationMinutes, 0);
    const todayHours = Number((todayMinutes / 60).toFixed(1));
    const targetHours = 4; // Daily objective
    const percent = Math.min(100, Math.round((todayHours / targetHours) * 100));

    return {
      todayHours,
      percent,
      targetHours,
      numLogsToday: todayLogs.length
    };
  }, [progress]);

  const totalStudiesMinutes = useMemo(() => {
    const logs = progress.studyLogs || [];
    return logs.reduce((acc, log) => acc + log.durationMinutes, 0);
  }, [progress]);

  // Handle addition of a new study log
  const handleAddStudyLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    const newLog: StudyLog = {
      id: "log_" + Date.now(),
      date: "2026-05-22", // Current system date
      subject,
      topic: topic.trim(),
      durationMinutes: Number(durationMinutes),
      difficulty,
      productivity,
      notes: notes.trim() || undefined
    };

    // Unlock achievement for first study log if not present
    let achievements = [...(progress.achievements || [])];
    if (achievements.length === 0 || !achievements.some(a => a.id === "ach1")) {
      achievements.push({
        id: "ach1",
        title: "Primeiro Passo",
        description: "Cadastrou a primeira sessão de estudos na Central.",
        unlockedAt: new Date().toISOString()
      });
    }

    const updatedLogs = [...(progress.studyLogs || []), newLog];
    onSaveProgress({
      ...progress,
      studyLogs: updatedLogs,
      achievements
    });

    setTopic("");
    setNotes("");
    if (soundOn) playMartialBeep("success");
  };

  // Remove a study log
  const handleDeleteLog = (logId: string) => {
    const updatedLogs = (progress.studyLogs || []).filter(l => l.id !== logId);
    onSaveProgress({
      ...progress,
      studyLogs: updatedLogs
    });
    if (soundOn) playMartialBeep("fail");
  };

  return (
    <div className="space-y-6" id="studies-container">
      
      {/* 1. Header controls tab */}
      <div className="bg-military-card border border-military-border p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold font-sans text-white flex items-center gap-2">
            <BookOpen className="text-military-accent w-5 h-5" />
            Quadro Operacional de Estudos (Papiro)
          </h3>
          <p className="text-xs text-gray-400 font-mono">Registre horas efetivas líquidas estudadas por dia e controle suas obrigações.</p>
        </div>

        {/* Global total Hours */}
        <div className="bg-military-highlight border border-military-border px-4 py-2 rounded flex items-center gap-3">
          <Clock className="w-5 h-5 text-military-accent" />
          <div>
            <span className="text-[10px] text-gray-400 font-mono uppercase block leading-none">TOTAL DE PAPIRO</span>
            <span className="text-base font-black text-military-accent">{(totalStudiesMinutes / 60).toFixed(1)} Horas</span>
          </div>
        </div>
      </div>

      {/* Grid of Logger and Dashboard targets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Study Logger form (Col-5) */}
        <div className="lg:col-span-5 bg-military-card border border-military-border rounded-xl p-4 shadow-lg">
          <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-2.5 mb-4 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            REGISTRAR ADESTRAMENTO TEXTUAL
          </h4>

          <form onSubmit={handleAddStudyLog} className="space-y-3.5">
            
            {/* Subject Selector */}
            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Selecione a Matéria</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-black/40 border border-military-border rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:border-military-accent focus:outline-none"
              >
                {subjectsList.map((sub, idx) => (
                  <option key={idx} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            {/* Topic sub-text */}
            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Subtema / Conteúdo Específico</label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: Revolução de 1930 ou Equações do 2º Grau"
                className="w-full bg-black/40 border border-military-border rounded px-3 py-2 text-xs text-zinc-100 placeholder-zinc-700 focus:border-military-accent focus:outline-none"
              />
            </div>

            {/* Grid of duration and productivity */}
            <div className="grid grid-cols-2 gap-3.5">
              
              {/* Duration Minutes */}
              <div>
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Tempo (Minutos)</label>
                <input
                  type="number"
                  required
                  min="5"
                  max="480"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-black/40 border border-military-border rounded px-3 py-1.5 text-xs text-zinc-100 focus:border-military-accent focus:outline-none"
                />
              </div>

              {/* Subjective Difficulty */}
              <div>
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Dificuldade Sentida</label>
                <div className="flex gap-1.5 mt-0.5">
                  {(["easy", "medium", "hard"] as const).map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setDifficulty(lvl)}
                      className={`flex-1 text-[10px] uppercase font-mono py-1 rounded border text-center transition cursor-pointer ${
                        difficulty === lvl
                          ? lvl === "easy"
                            ? "bg-emerald-950/40 border-emerald-500 text-emerald-400 font-bold"
                            : lvl === "medium"
                            ? "bg-amber-950/40 border-military-accent text-military-accent font-bold"
                            : "bg-red-950/40 border-red-500 text-red-400 font-bold"
                          : "bg-black/40 border-military-border text-gray-500 hover:bg-military-highlight/50"
                      }`}
                    >
                      {lvl === "easy" ? "Fácil" : lvl === "medium" ? "Média" : "Alta"}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Productivity slider indicator */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Produtividade Escolar / Nível de Foco</label>
                <span className="text-xs font-mono font-bold text-military-accent flex items-center gap-0.5">
                  {productivity} <Star className="w-3 h-3 fill-military-accent text-military-accent inline" />
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={productivity}
                onChange={(e) => setProductivity(Number(e.target.value))}
                className="w-full accent-military-accent cursor-pointer h-1.5 bg-black/40 rounded-lg"
              />
            </div>

            {/* Brief Comments/Notes */}
            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Anotações extras / Desempenho no papiro</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Errei 3 questões em exercícios, revisar leis de conservação na próxima semana..."
                rows={2}
                className="w-full bg-black/40 border border-military-border rounded px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-750 focus:border-military-accent focus:outline-none resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-military-accent hover:bg-military-accent-hover text-black font-bold font-sans uppercase text-xs py-2.5 rounded transition duration-200 shadow cursor-pointer"
            >
              Arquivar Assunto Estudado
            </button>

          </form>
        </div>

        {/* RIGHT COLUMN: Daily Goal status & Spaced Review Guide (Col-7) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Daily Goal card */}
          <div className="bg-military-card border border-military-border rounded-xl p-4 shadow-lg">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="text-sm font-bold font-mono text-zinc-200 uppercase tracking-wide">META DE PAPIRO DIÁRIA</h4>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">Seu relógio militar de papiro indica <strong>4 horas líquidas</strong> diárias.</p>
              </div>
              <span className="text-xs bg-military-highlight border border-military-border text-gray-300 px-2 py-0.5 rounded font-mono">2026-05-22</span>
            </div>

            {/* Progress bar */}
            <div className="h-4 bg-black/40 rounded-full w-full overflow-hidden border border-military-border relative">
              <div 
                className={`h-full rounded-full bg-gradient-to-r ${statsToday.percent >= 100 ? "from-emerald-600 to-emerald-450 text-zinc-950 font-bold" : "from-military-highlight to-military-accent"}`}
                style={{ width: `${statsToday.percent}%` }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black pointer-events-none text-zinc-150">
                {statsToday.todayHours}h de {statsToday.targetHours}h de Estudos ({statsToday.percent}%)
              </div>
            </div>

            {/* Completion motivational indicator */}
            <div className="mt-3 bg-black/30 rounded-xl border border-military-border p-2.5 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <AlertCircle className="w-4 h-4 text-military-accent" />
                <span>Sessões registradas hoje: <strong>{statsToday.numLogsToday}</strong></span>
              </div>
              {statsToday.percent >= 100 ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5" /> MISSÃO CUMPRIDA!
                </span>
              ) : (
                <span className="text-zinc-500">Marche firme!</span>
              )}
            </div>
          </div>

          {/* Spaced Review guidelines */}
          <div className="bg-military-card border border-military-border rounded-xl p-4 shadow-lg flex-1 flex flex-col">
            <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-military-border pb-2 mb-3.5 flex items-center gap-1">
              <ClipboardList className="w-4 h-4 text-military-accent" />
              INSTRUÇÃO DE REVISÃO ESPAÇADA
            </h4>

            <p className="text-xs text-gray-400 font-mono mb-4">
              Para fixar matérias complexas em sua memória sináptica de longo prazo, marque as caixas de revisão abaixo decorrido o prazo legal desde o primeiro papiro:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-military-highlight border border-military-border p-3 rounded-xl flex flex-col justify-between hover:border-military-accent/40 hover:bg-military-highlight/80 transition duration-150">
                <div>
                  <span className="text-xs font-black text-military-accent font-mono">1 DIA (Alvorada)</span>
                  <p className="text-[10px] text-gray-400 mt-1">Revisão por fichamento rápido de 10 minutos para reter os conceitos do dia anterior.</p>
                </div>
                <div className="mt-3 pt-2 border-t border-military-border flex justify-between items-center text-[10px] text-zinc-500 uppercase font-mono">
                  <span>Recomendado</span>
                  <span className="text-emerald-500 font-bold font-mono">Atraso: 0h</span>
                </div>
              </div>

              <div className="bg-military-highlight border border-military-border p-3 rounded-xl flex flex-col justify-between hover:border-military-accent/40 hover:bg-military-highlight/80 transition duration-150">
                <div>
                  <span className="text-xs font-black text-blue-400 font-mono">7 DIAS (Patrulha)</span>
                  <p className="text-[10px] text-gray-400 mt-1">Resolução de 5 questões sem consulta sobre o tema anterior para solidificar lacunas.</p>
                </div>
                <div className="mt-3 pt-2 border-t border-military-border flex justify-between items-center text-[10px] text-zinc-500 uppercase font-mono">
                  <span>Planejado</span>
                  <span className="text-zinc-400">Em 5 dias</span>
                </div>
              </div>

              <div className="bg-military-highlight border border-military-border p-3 rounded-xl flex flex-col justify-between hover:border-military-accent/40 hover:bg-military-highlight/80 transition duration-150">
                <div>
                  <span className="text-xs font-black text-purple-400 font-mono">30 DIAS (Geral)</span>
                  <p className="text-[10px] text-gray-400 mt-1">Simular com cronômetro o assunto mesclado com toda a matéria editalícia geral.</p>
                </div>
                <div className="mt-3 pt-2 border-t border-military-border flex justify-between items-center text-[10px] text-zinc-500 uppercase font-mono">
                  <span>Fase Estratégica</span>
                  <span className="text-zinc-550">Pendente</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* 3. History listing of logged studies */}
      <div className="bg-military-card border border-military-border rounded-xl p-5 shadow-lg" id="history-box">
        <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-military-border pb-3 mb-4 flex items-center gap-1.5">
          <History className="w-4 h-4 text-military-accent" />
          REGISTRO HISTÓRICO DE ESTUDOS REALIZADOS ({progress.studyLogs?.length || 0})
        </h4>

        {!progress.studyLogs || progress.studyLogs.length === 0 ? (
          <div className="text-center py-10 text-zinc-500 border border-dashed border-military-border rounded-xl bg-black/10">
            <ClipboardList className="w-10 h-10 text-zinc-700 mx-auto mb-2" />
            <p className="text-sm font-mono">Caderneta de Papiro Vazia!</p>
            <p className="text-xs mt-1 text-zinc-650">Sua dedicação não foi registrada ainda. Preencha o formulário acima para relatar sua patrulha acadêmica.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-military-border text-gray-500 uppercase font-mono text-[9px] tracking-wider">
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Matéria</th>
                  <th className="py-2.5 px-3">Assunto Estudo</th>
                  <th className="py-2.5 px-3 text-center">Tempo (Min)</th>
                  <th className="py-2.5 px-3 text-center">Dificuldade</th>
                  <th className="py-2.5 px-3 text-center">Foco IA</th>
                  <th className="py-2.5 px-3">Comentários do Aluno</th>
                  <th className="py-2.5 px-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-military-border/60 text-zinc-300">
                {[...(progress.studyLogs || [])].reverse().map((log) => (
                  <tr key={log.id} className="hover:bg-military-highlight/50 transition">
                    <td className="py-2.5 px-3 font-mono text-[10px] text-zinc-500 select-none">{log.date}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-black/40 border border-military-border text-military-accent font-bold font-mono text-[10px]">
                        {log.subject}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-zinc-200">{log.topic}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-zinc-100">{log.durationMinutes}m</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`text-[9px] font-bold font-mono uppercase px-1 py-0.5 rounded border inline-block ${
                        log.difficulty === "easy" 
                          ? "bg-emerald-950/40 border-emerald-950 text-emerald-400" 
                          : log.difficulty === "medium" 
                          ? "bg-amber-950/40 border-amber-950 text-military-accent" 
                          : "bg-red-950/20 border-red-950 text-red-400"
                       }`}>
                        {log.difficulty === "easy" ? "Fácil" : log.difficulty === "medium" ? "Média" : "Alta"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < log.productivity ? "fill-military-accent text-military-accent" : "text-zinc-800"}`} 
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400 italic font-mono text-[11px] max-w-[200px] truncate" title={log.notes}>
                      {log.notes || "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-zinc-500 hover:text-red-400 p-1 hover:bg-red-950/25 rounded transition cursor-pointer"
                        title="Expurgar Registro"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
