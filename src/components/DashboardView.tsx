import React, { useMemo } from "react";
import { CadetProgress, StudyLog, PlannerEvent } from "../types";
import { Clock, Calendar, BookOpen, Target, ChevronRight, TrendingUp, Award, Zap } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface DashboardViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ progress, soundOn, onNavigate }: DashboardViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  // Randomized military guidelines & quotes
  const militaryQuotes = useMemo(() => [
    { text: "Treino difícil, combate fácil. O suor poupa o sangue!", autor: "Doutrina Militar" },
    { text: "A persistência realiza o impossível. Mantenha a guarda e resista até a aprovação.", autor: "Cmte. de Operações" },
    { text: "A disciplina é o elo robusto que une o sonho do cadete à conquista de sua farda.", autor: "Academia Militar de Agulhas Negras" },
    { text: "A alvorada às 05h00 é dura, mas o papiro constante gera generais.", autor: "Conselho de Instrução" },
    { text: "Não pergunte se você é capaz; dê o comando ao seu cérebro e marche.", autor: "Instrutor de Selva" }
  ], []);

  const quoteOfTheDay = useMemo(() => {
    const day = new Date().getDate();
    return militaryQuotes[day % militaryQuotes.length];
  }, [militaryQuotes]);

  // Aggregate stats
  const stats = useMemo(() => {
    const logs = progress.studyLogs || [];
    const totalMinutes = logs.reduce((acc, log) => acc + log.durationMinutes, 0);
    const totalHours = Number((totalMinutes / 60).toFixed(1));
    const weeklyGoalHours = 35; // default scale
    const weeklyPercent = Math.min(100, Math.round((totalHours / weeklyGoalHours) * 100));

    // Calendar tasks completed
    const events = progress.planner || [];
    const completedEvents = events.filter(e => e.completed).length;
    const totalEvents = events.length;
    const plannerPercent = totalEvents > 0 ? Math.round((completedEvents / totalEvents) * 100) : 0;

    // Subjects and duration
    const subjectMinutes: { [subject: string]: number } = {};
    logs.forEach(log => {
      subjectMinutes[log.subject] = (subjectMinutes[log.subject] || 0) + log.durationMinutes;
    });

    const topSubject = Object.entries(subjectMinutes).sort((a,b) => b[1] - a[1])[0]?.[0] || "Papiro Inicial";

    return {
      totalHours,
      weeklyPercent,
      completedEvents,
      totalEvents,
      plannerPercent,
      topSubject,
      subjectMinutes
    };
  }, [progress]);

  // Countdown calculations relative to current user date of May 22, 2026
  const currentExamCountdowns = useMemo(() => {
    const today = new Date("2026-05-22T22:28:27Z"); // hardcoded simulation time
    
    const exams = [
      { name: "EEAR (Aeronáutica)", date: new Date("2026-06-21") },
      { name: "PMSP (Soldado)", date: new Date("2026-06-28") },
      { name: "Oficial Barro Branco", date: new Date("2026-08-16") },
      { name: "EsPCEx (Cadete)", date: new Date("2026-09-26") },
      { name: "ESA (Sargento)", date: new Date("2026-10-04") },
      { name: "ENEM", date: new Date("2026-11-08") }
    ];

    return exams.map(ex => {
      const diffTime = ex.date.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return {
        name: ex.name,
        days: diffDays > 0 ? diffDays : 0,
        formattedDate: ex.date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
      };
    });
  }, []);

  // Prep data for custom SVG Performance chart
  const chartData = useMemo(() => {
    // 6 basic standard subjects
    const defaultSubjects = ["Matemática", "Física", "Português", "Química", "História", "Geografia"];
    const records = stats.subjectMinutes;

    return defaultSubjects.map(sub => {
      const minutesOnSubject = records[sub] || 0;
      const hours = Number((minutesOnSubject / 60).toFixed(1));
      return {
        subject: sub,
        hours
      };
    });
  }, [stats]);

  const maxChartVal = useMemo(() => {
    const vals = chartData.map(d => d.hours);
    return Math.max(...vals, 5); // Fallback scale
  }, [chartData]);

  return (
    <div className="space-y-6" id="dashboard-container">
      
      {/* 1. Motivational Barracks Box */}
      <section className="bg-military-card border border-military-border border-l-4 border-l-military-accent p-4 rounded-xl shadow-md" id="motivational-banner">
        <div className="flex items-start gap-3">
          <div className="bg-military-highlight p-2 rounded text-military-accent mt-1">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-military-accent font-mono font-bold text-xs uppercase tracking-wider">Breve Diário Militar</h3>
            <p className="text-zinc-100 italic text-base font-medium mt-1">
              &ldquo;{quoteOfTheDay.text}&rdquo;
            </p>
            <p className="text-zinc-400 font-mono text-xs mt-1.5 flex items-center gap-1">
              <span>— {quoteOfTheDay.autor}</span>
              <span className="text-military-accent font-bold">★</span>
            </p>
          </div>
        </div>
      </section>

      {/* Grid of study indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Core Stat: Hours Studied (Ring) */}
        <div className="bg-military-card border border-military-border p-5 rounded-xl flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-110 transition duration-300">
            <Clock className="w-24 h-24 text-zinc-400" />
          </div>
          
          <div className="relative w-20 h-20 flex-shrink-0">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                className="text-military-highlight"
                strokeWidth="6"
                stroke="currentColor"
                fill="transparent"
                r="34"
                cx="40"
                cy="40"
              />
              <circle
                className="text-military-accent"
                strokeWidth="6"
                strokeDasharray={2 * Math.PI * 34}
                strokeDashoffset={2 * Math.PI * 34 * (1 - stats.weeklyPercent / 100)}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r="34"
                cx="40"
                cy="40"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-100">
              <span className="text-lg font-black">{stats.weeklyPercent}%</span>
              <span className="text-[9px] text-zinc-400 font-mono">META</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs font-mono uppercase">
              <Clock className="w-3.5 h-3.5 text-military-accent" />
              <span>Volume de Papiro</span>
            </div>
            <h4 className="text-2xl font-black text-white mt-1">{stats.totalHours} HS</h4>
            <p className="text-xs text-zinc-450 mt-0.5">Sua meta semanal de estudos é <strong className="text-military-accent">35 hs</strong></p>
          </div>
        </div>

        {/* Task Planner Gauge */}
        <div className="bg-military-card border border-military-border p-5 rounded-xl flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-110 transition duration-300">
            <Calendar className="w-24 h-24 text-zinc-400" />
          </div>

          <div className="relative w-20 h-20 flex-shrink-0">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                className="text-military-highlight"
                strokeWidth="6"
                stroke="currentColor"
                fill="transparent"
                r="34"
                cx="40"
                cy="40"
              />
              <circle
                className="text-military-accent"
                strokeWidth="6"
                strokeDasharray={2 * Math.PI * 34}
                strokeDashoffset={2 * Math.PI * 34 * (1 - (stats.plannerPercent || 0) / 100)}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r="34"
                cx="40"
                cy="40"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-100">
              <span className="text-lg font-black">{stats.plannerPercent}%</span>
              <span className="text-[9px] text-zinc-400 font-mono">OK</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs font-mono uppercase">
              <Calendar className="w-3.5 h-3.5 text-military-accent" />
              <span>Metas do Planner</span>
            </div>
            <h4 className="text-2xl font-black text-white mt-1">
              {stats.completedEvents}/{stats.totalEvents}
            </h4>
            <p className="text-xs text-zinc-450 mt-0.5">Missões planejadas e concluídas no calendário semanal.</p>
          </div>
        </div>

        {/* Top Focus Subject card */}
        <div className="bg-military-card border border-military-border p-5 rounded-xl flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute -top-1 -right-1 bg-military-accent text-black p-2 text-xs font-sans font-bold rounded-bl-xl shadow-md">
            Líder
          </div>
          <div className="bg-military-highlight p-3 rounded-full text-military-accent">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <span className="text-zinc-500 text-xs font-mono uppercase tracking-wider block">Foco com Maior Volume</span>
            <h4 className="text-xl font-bold text-white mt-1 truncate max-w-[190px]">{stats.topSubject}</h4>
            <span className="text-xs text-gray-400 block mt-1">
              Persista com as revisões de {stats.topSubject} para selar a teoria.
            </span>
          </div>
        </div>

      </div>

      {/* Main Core Dashboard Layout Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Countdown Trackers (Lg-5) */}
        <div className="lg:col-span-5 bg-military-card border border-military-border rounded-xl p-5 shadow-lg space-y-4" id="countdown-card">
          <div className="flex items-center justify-between border-b border-military-border pb-3">
            <h4 className="text-sm font-bold font-mono text-zinc-200 tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-military-accent" />
              CONTAGEM REGRESSIVA (DIAS PRÓXIMOS)
            </h4>
            <span className="text-[10px] font-mono text-zinc-500">Target 2026/27</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 max-h-[360px] overflow-y-auto pr-1">
            {currentExamCountdowns.map((ex, idx) => (
              <div 
                key={idx} 
                className="bg-black/30 border border-military-border hover:border-military-accent/50 rounded-xl p-3 flex items-center justify-between gap-2 transform hover:-translate-x-1 transition duration-200"
              >
                <div>
                  <h5 className="text-xs font-extrabold text-zinc-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-military-accent inline-block"></span>
                    {ex.name}
                  </h5>
                  <span className="text-[10px] text-zinc-450 font-mono block mt-0.5 ml-2.5">
                    Data Oficial: {ex.formattedDate}
                  </span>
                </div>
                
                <div className="text-right flex-shrink-0">
                  <span className="text-base font-black text-military-accent font-mono tracking-tighter">
                    {ex.days} <span className="text-[10px] font-mono font-medium text-zinc-450 uppercase">Dias</span>
                  </span>
                  <div className="h-1 bg-military-highlight rounded-full w-12 mt-1 ml-auto overflow-hidden">
                    <div 
                      className="h-full bg-military-accent rounded-full" 
                      style={{ width: `${Math.max(15, Math.min(100, (ex.days / 150) * 100))}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button 
            className="w-full text-center bg-black/40 border border-military-border hover:border-military-accent/50 hover:bg-military-highlight text-zinc-200 font-mono text-xs py-2 rounded transition duration-200 flex items-center justify-center gap-1 cursor-pointer"
            onClick={() => handleActionWithBeep(() => onNavigate("exams"))}
          >
            <span>Consultar Detalhes dos Editais</span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-500 animate-pulse" />
          </button>
        </div>

        {/* RIGHT COLUMN: SVG Performance Chart (Lg-7) */}
        <div className="lg:col-span-7 bg-military-card border border-military-border rounded-xl p-5 shadow-lg flex flex-col" id="chart-card">
          <div className="flex items-center justify-between border-b border-military-border pb-3">
            <h4 className="text-sm font-bold font-mono text-zinc-200 tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-military-accent animate-pulse" />
              DESEMPENHO OPERACIONAL DE MATÉRIAS
            </h4>
            <span className="text-[10px] font-mono text-gray-500">Horas Acumuladas</span>
          </div>

          <div className="flex-1 flex flex-col justify-end mt-6 min-h-[220px]">
            {/* Custom SVG Bar Chart */}
            <div className="flex items-end justify-between gap-3 sm:gap-4 md:gap-5 px-2 relative">
              {chartData.map((d, index) => {
                const percent = Math.max(8, (d.hours / maxChartVal) * 100);
                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative">
                    {/* Hover hours tooltips */}
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-black border border-military-border text-military-accent font-mono text-bold text-[10px] px-2 py-0.5 rounded shadow z-10 transition duration-150 transform -translate-y-1">
                      {d.hours}h
                    </div>

                    {/* Chart Bar */}
                    <div className="w-full rounded-t-lg bg-black/40 border border-military-border overflow-hidden relative flex items-end h-[160px]">
                      <div 
                        className="w-full bg-gradient-to-t from-military-highlight to-military-accent border-t border-military-accent/50 rounded-t shadow transition-all duration-700 hover:opacity-95" 
                        style={{ height: `${percent}%` }}
                      ></div>
                    </div>

                    {/* Subject label abbreviation */}
                    <span className="text-[10px] font-bold text-zinc-300 font-mono mt-2 truncate w-full text-center" title={d.subject}>
                      {d.subject.substring(0, 4)}.
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500 mt-0.5">
                      {d.hours}h
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart legend brief */}
          <div className="border-t border-military-border mt-5 pt-3 text-xs text-zinc-450 font-mono flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-gradient-to-tr from-military-highlight to-military-accent inline-block border border-military-border"></span>
            <span>Estudo Ativo (Focado). Registre seus papiros de hoje na seção de <strong>Estudos</strong> para manter o gráfico militar em ascensão.</span>
          </div>
        </div>

      </div>

      {/* Grid of quick study action entries */}
      <section className="bg-military-card border border-military-border p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-military-highlight border border-military-border text-military-accent rounded-lg flex items-center justify-center font-bold">
            ⚔️
          </div>
          <div>
            <h5 className="text-white text-sm font-extrabold">Operações Escolares em Foco</h5>
            <p className="text-xs text-gray-400 font-mono">Dúvidas, revisões aceleradas com IA e provas físicas.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => handleActionWithBeep(() => onNavigate("studies"))}
            className="px-3 py-1.5 bg-military-highlight hover:bg-military-highlight/85 text-zinc-200 border border-military-border text-xs font-mono rounded transition duration-150 cursor-pointer"
          >
            💻 Registar Estudo
          </button>
          <button 
            onClick={() => handleActionWithBeep(() => onNavigate("flashcards"))}
            className="px-3 py-1.5 bg-military-highlight hover:bg-military-highlight/85 text-zinc-200 border border-military-border text-xs font-mono rounded transition duration-150 cursor-pointer"
          >
            🧠 Flashcards IA
          </button>
          <button 
            onClick={() => handleActionWithBeep(() => onNavigate("essay"))}
            className="px-3 py-1.5 bg-military-highlight hover:bg-military-highlight/85 text-zinc-200 border border-military-border text-xs font-mono rounded transition duration-150 cursor-pointer"
          >
            ✍️ Redação IA
          </button>
        </div>
      </section>

    </div>
  );
}
