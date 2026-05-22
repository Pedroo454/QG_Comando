import React, { useMemo } from "react";
import { CadetProgress, User, PlannerEvent } from "../types";
import { CONCURSOS_DATA, ConcursoInfo } from "../data/concursos";
import { Award, Calendar, Users, ShieldAlert, BookOpen, Star, Sparkles, Check } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface ConcursosViewProps {
  user: User | null;
  progress: CadetProgress;
  soundOn: boolean;
  onUpdateTargetExam: (examName: string) => void;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function ConcursosView({
  user,
  progress,
  soundOn,
  onUpdateTargetExam,
  onSaveProgress
}: ConcursosViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  // Preset syllabus and initial agenda tasks for study plan
  const handleSetupStudyPlan = (concurso: ConcursoInfo) => {
    handleActionWithBeep(() => {
      // 1. Update overall targeted exam
      onUpdateTargetExam(concurso.name.split(" ")[0]); // E.g., 'EsPCEx' or 'ESA'

      // 2. Draft customized structural events representing the specific syllabus
      const newPlannerEvents: PlannerEvent[] = concurso.studyPlanTemplate.map((item, idx) => ({
        id: "con_plan_" + Date.now() + "_" + idx,
        date: "2026-05-23", // Slated on tomorrow
        title: `Meta ${concurso.name.split(" ")[0]}: ${item}`,
        type: idx === 1 ? "essay" : idx === 2 ? "simulated" : "review",
        completed: false,
        priority: idx === 0 ? "high" : "medium"
      }));

      // Merge and remove duplicates under name
      const currentEvents = progress.planner || [];
      const filteredEvents = currentEvents.filter(e => !e.title.startsWith(`Meta ${concurso.name.split(" ")[0]}`));
      const updatedEvents = [...filteredEvents, ...newPlannerEvents];

      // Add a customized welcome log to studies
      const firstSubject = concurso.subjects[0] || "Português";
      const customizedLog = {
        id: "cl_l_" + Date.now(),
        date: "2026-05-22",
        subject: firstSubject,
        topic: `Alinhamento Inicial da Ficha do Edital ${concurso.name.split(" ")[0]}`,
        durationMinutes: 45,
        difficulty: "easy" as const,
        productivity: 5,
        notes: `Plano de Estudos ativado hoje! Foco absoluto em ${concurso.subjects.slice(0, 3).join(", ")}.`
      };

      const updatedLogs = [...(progress.studyLogs || []), customizedLog];

      // Unlock a special medal badge
      const achievements = [...(progress.achievements || [])];
      let medalId = `medal_${concurso.id}`;
      if (!achievements.some(a => a.id === medalId)) {
        achievements.push({
          id: medalId,
          title: `Plano ${concurso.name.split(" ")[0]}`,
          description: `Ativou as diretrizes táticas de papiro para o edital do ${concurso.name.split(" ")[0]}!`,
          unlockedAt: new Date().toISOString()
        });
      }

      onSaveProgress({
        ...progress,
        planner: updatedEvents,
        studyLogs: updatedLogs,
        achievements
      });

      // Play trumpet audio tone of alignment
      if (soundOn) {
        playMartialBeep("trumpet");
      }

      alert(`🎖️ Plano de Estudos da ${concurso.name} foi incorporado com sucesso! Suas metas semanais foram atualizadas, um log inicial foi registrado e o seu brasão foi realinhado.`);
    });
  };

  return (
    <div className="space-y-6" id="exams-section">
      
      {/* 1. Header controls tab */}
      <div className="bg-military-card border border-military-border p-5 rounded-xl">
        <h3 className="text-lg font-bold font-sans text-white flex items-center gap-2">
          <Award className="text-military-accent w-5 h-5" />
          Aba de Concursos & Editais Oficiais
        </h3>
        <p className="text-xs text-gray-400 font-mono">
          Navegue pelas principais diretrizes estudantis federais e corporativas do país e calibre o seu cronograma em um clique.
        </p>
      </div>

      {/* Grid of official military cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="concursos-grid">
        {CONCURSOS_DATA.map((con) => {
          
          const isCurrentActiveTarget = user?.targetExam.toLowerCase().includes(con.id) || 
                                        con.name.toLowerCase().includes(user?.targetExam.toLowerCase() || "NONE");

          return (
            <div 
              key={con.id} 
              className={`bg-military-card border rounded-xl overflow-hidden flex flex-col justify-between hover:scale-[1.015] hover:border-military-accent/50 transition duration-350 ${
                isCurrentActiveTarget ? "border-military-accent shadow-lg shadow-military-accent/5" : "border-military-border"
              }`}
            >
              {/* Emblem ribbon */}
              <div className="p-4.5 bg-black/30 flex items-center justify-between gap-3 border-b border-military-border">
                <div className="flex items-center gap-3">
                  <div className="text-2xl w-10 id-crest h-10 bg-black/40 border border-military-border text-military-accent rounded flex items-center justify-center font-bold font-mono">
                    {con.logo}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-zinc-100 tracking-tight select-all leading-tight">{con.name}</h4>
                    <span className="text-[10px] text-gray-500 font-mono mt-0.5 inline-block">{con.editalStatus}</span>
                  </div>
                </div>

                {isCurrentActiveTarget && (
                  <span className="text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-military-accent text-black tracking-wider shadow">
                     Foco Ativo
                  </span>
                )}
              </div>

              {/* Central Details Area */}
              <div className="p-4.5 space-y-3.5 flex-1 select-none">
                <p className="text-xs text-gray-400 leading-relaxed font-mono">
                  {con.description}
                </p>

                {/* Technical stats blocks */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  
                  {/* Vagas */}
                  <div className="bg-black/35 border border-military-border rounded p-2">
                    <span className="text-gray-500 block uppercase">Vagas Previstas</span>
                    <strong className="text-zinc-200 block text-[11px] truncate">{con.vagas}</strong>
                  </div>

                  {/* Idade Limite */}
                  <div className="bg-black/35 border border-military-border rounded p-2">
                    <span className="text-gray-500 block uppercase">Faixa de Idade</span>
                    <strong className="text-zinc-200 block text-[11px] truncate">{con.ageLimit}</strong>
                  </div>

                  {/* Prova */}
                  <div className="bg-black/35 border border-military-border rounded p-2 col-span-2">
                    <span className="text-gray-500 block uppercase flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-military-accent" /> DATA DA PROVA
                    </span>
                    <strong className="text-military-accent block text-xs mt-0.5 truncate">{con.examDate}</strong>
                  </div>

                </div>

                {/* Syllabus badges tags */}
                <div className="space-y-1 pt-1">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block font-bold">Grade de papiro exigido:</span>
                  <div className="flex flex-wrap gap-1 leading-none">
                    {con.subjects.map((sub, sidx) => (
                      <span 
                        key={sidx} 
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-military-border bg-black/40 text-gray-300"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Boundary alerts */}
                <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-mono pt-1.5 leading-tight">
                  <ShieldAlert className="w-4 h-4 text-military-accent flex-shrink-0" />
                  <span>Dificuldade avaliada pelo quartel: <strong className="text-military-accent font-bold uppercase">{con.difficulty}</strong></span>
                </div>

              </div>

              {/* Action buttons footer */}
              <div className="p-4 bg-black/25 border-t border-military-border leading-none">
                <button
                  onClick={() => handleSetupStudyPlan(con)}
                  className={`w-full text-center text-xs font-mono py-2 rounded border transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                    isCurrentActiveTarget
                      ? "bg-military-accent border-military-accent text-black font-black"
                      : "bg-black/40 hover:bg-military-highlight border border-military-border text-zinc-200 font-bold"
                  }`}
                >
                  {isCurrentActiveTarget ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-black" />
                      <span>Plano de Estudos Ativo</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-military-accent animate-pulse" />
                      <span>Acessar Plano de Estudos</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
