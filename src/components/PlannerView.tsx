import React, { useState, useMemo } from "react";
import { CadetProgress, PlannerEvent, PlannerEventType, PriorityType } from "../types";
import { Calendar as CalendarIcon, ListPlus, ChevronLeft, ChevronRight, CheckSquare, Square, Trash2, CalendarDays, AlertTriangle, BatteryCharging, Trophy } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface PlannerViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function PlannerView({ progress, soundOn, onSaveProgress }: PlannerViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  const [currentDate, setCurrentDate] = useState(new Date("2026-05-22")); // Baseline mid-year 2026
  const [selectedDate, setSelectedDate] = useState<string>("2026-05-22");
  const [viewMode, setViewMode] = useState<"calendar" | "agenda">("calendar");

  // Form registration state
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventType, setNewEventType] = useState<PlannerEventType>("review");
  const [newEventPriority, setNewEventPriority] = useState<PriorityType>("medium");

  // Type definitions, colors & translation labels
  const eventTypesDef: Record<PlannerEventType, { label: string; color: string; bg: string; border: string }> = {
    exam: { label: "Prova Militar", color: "text-red-400", bg: "bg-red-950/30", border: "border-red-900" },
    simulated: { label: "Simulado Geral", color: "text-amber-400", bg: "bg-amber-950/30", border: "border-amber-900" },
    review: { label: "Revisão Periódica", color: "text-azure-400 bg-zinc-900", bg: "bg-blue-950/30", border: "border-blue-900" },
    rest: { label: "Descanso / Lazer", color: "text-emerald-400", bg: "bg-emerald-950/30", border: "border-emerald-900" },
    taf: { label: "Treino Físico TAF", color: "text-teal-400", bg: "bg-teal-950/30", border: "border-teal-950" },
    essay: { label: "Escrita de Redação", color: "text-purple-400", bg: "bg-purple-950/30", border: "border-purple-900" },
    appointment: { label: "Compromisso", color: "text-zinc-300", bg: "bg-zinc-850", border: "border-zinc-800" }
  };

  const priorityColors = {
    low: "text-zinc-550 border-zinc-800 bg-zinc-950",
    medium: "text-amber-500 border-amber-950 bg-amber-950/10",
    high: "text-red-500 border-red-950 bg-red-950/10 font-bold"
  };

  // Calendar Math calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const daysInMonth = useMemo(() => {
    return new Date(year, month + 1, 0).getDate();
  }, [year, month]);

  const firstDayIndex = useMemo(() => {
    // Determine day of the week for day 1
    return new Date(year, month, 1).getDay();
  }, [year, month]);

  const changeMonth = (direction: -1 | 1) => {
    handleActionWithBeep(() => {
      setCurrentDate(new Date(year, month + direction, 1));
    });
  };

  // Filter events by selected date inside calendar mode
  const currentSelectedEvents = useMemo(() => {
    const list = progress.planner || [];
    return list.filter(e => e.date === selectedDate);
  }, [progress, selectedDate]);

  // Aggregate all forthcoming events for agenda mode
  const allEventsOrdered = useMemo(() => {
    const list = [...(progress.planner || [])];
    return list.sort((a,b) => a.date.localeCompare(b.date));
  }, [progress]);

  // Handle addition of events
  const handleAddNewEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    const newEvent: PlannerEvent = {
      id: "ev_" + Date.now(),
      date: selectedDate,
      title: newEventTitle.trim(),
      type: newEventType,
      completed: false,
      priority: newEventPriority
    };

    const updatedList = [...(progress.planner || []), newEvent];
    onSaveProgress({
      ...progress,
      planner: updatedList
    });

    setNewEventTitle("");
    if (soundOn) playMartialBeep("success");
  };

  // Toggle event completed state
  const handleToggleEvent = (eventId: string) => {
    const updatedList = (progress.planner || []).map(e => {
      if (e.id === eventId) {
        const nextState = !e.completed;
        if (soundOn) playMartialBeep(nextState ? "success" : "click");
        return { ...e, completed: nextState };
      }
      return e;
    });

    onSaveProgress({
      ...progress,
      planner: updatedList
    });
  };

  // Delete event
  const handleDeleteEvent = (eventId: string) => {
    const updatedList = (progress.planner || []).filter(e => e.id !== eventId);
    onSaveProgress({
      ...progress,
      planner: updatedList
    });
    if (soundOn) playMartialBeep("fail");
  };

  // Helper dictionary mapping events on daily basis for quick pointer markers
  const eventsByDayMap = useMemo(() => {
    const map: Record<string, PlannerEvent[]> = {};
    (progress.planner || []).forEach(e => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return map;
  }, [progress]);

  return (
    <div className="space-y-6" id="planner-section">
      
      {/* 1. Header controls tab */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-military-card border border-military-border p-4 rounded-xl">
        <div>
          <h3 className="text-lg font-bold font-sans text-white flex items-center gap-2">
            <CalendarIcon className="text-military-accent w-5 h-5 animate-pulse" />
            Agenda e Missões Semanais
          </h3>
          <p className="text-xs text-gray-400 font-mono">Ordene seus Simulados, TAF, Redações e Treinos táticos.</p>
        </div>

        {/* View mode buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleActionWithBeep(() => setViewMode("calendar"))}
            className={`px-3 py-1.5 text-xs font-mono rounded border cursor-pointer ${
              viewMode === "calendar"
                ? "bg-military-highlight border-military-border text-military-accent font-bold"
                : "bg-black/40 border-military-border text-zinc-400 hover:bg-military-highlight/50"
            } transition duration-150`}
            id="view-calendar-btn"
          >
            Modo Calendário
          </button>
          <button
            onClick={() => handleActionWithBeep(() => setViewMode("agenda"))}
            className={`px-3 py-1.5 text-xs font-mono rounded border cursor-pointer ${
              viewMode === "agenda"
                ? "bg-military-highlight border-military-border text-military-accent font-bold"
                : "bg-black/40 border-military-border text-zinc-400 hover:bg-military-highlight/50"
            } transition duration-150`}
            id="view-agenda-btn"
          >
            Modo Agenda Geral ({allEventsOrdered.length})
          </button>
        </div>
      </div>

      {viewMode === "calendar" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Calendar visual board grids (Col-7) */}
          <div className="lg:col-span-7 bg-military-card border border-military-border rounded-xl p-4 shadow-lg flex flex-col">
            
            {/* Header navigator of calendar */}
            <div className="flex items-center justify-between pb-4 border-b border-military-border mb-4">
              <h4 className="text-sm font-bold font-mono text-zinc-200">
                {monthNames[month]} {year}
              </h4>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => changeMonth(-1)}
                  className="p-1 border border-military-border rounded hover:bg-military-highlight text-zinc-400 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleActionWithBeep(() => setCurrentDate(new Date("2026-05-22")))}
                  className="px-2 py-0.5 text-[10px] font-mono rounded border border-military-border text-zinc-400 hover:bg-military-highlight cursor-pointer"
                >
                  Hoje
                </button>
                <button 
                  onClick={() => changeMonth(1)}
                  className="p-1 border border-military-border rounded hover:bg-military-highlight text-zinc-400 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days of week */}
            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] text-zinc-500 font-extrabold uppercase mb-1">
              <div>Dom</div>
              <div>Seg</div>
              <div>Ter</div>
              <div>Qua</div>
              <div>Qui</div>
              <div>Sex</div>
              <div>Sáb</div>
            </div>

            {/* Calendar days matrix */}
            <div className="grid grid-cols-7 gap-1.5 text-xs text-zinc-300">
              {/* Padding empty boxes */}
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square bg-black/10 rounded-lg border border-transparent"></div>
              ))}

              {/* Real numerical days */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const paddedDay = String(dayNum).padStart(2, "0");
                const paddedMonth = String(month + 1).padStart(2, "0");
                const dateStr = `${year}-${paddedMonth}-${paddedDay}`;
                
                const isToday = dateStr === "2026-05-22";
                const isSelected = dateStr === selectedDate;

                // Day events list
                const dayEvents = eventsByDayMap[dateStr] || [];
                const incompleteCount = dayEvents.filter(e => !e.completed).length;

                return (
                  <button
                    key={`day-${dayNum}`}
                    onClick={() => handleActionWithBeep(() => setSelectedDate(dateStr))}
                    className={`aspect-square rounded border flex flex-col items-center justify-between p-1.5 transition duration-150 cursor-pointer ${
                      isSelected
                        ? "bg-military-highlight border-military-accent text-military-accent font-bold"
                        : isToday
                        ? "bg-military-highlight border-military-border text-white font-extrabold shadow"
                        : "bg-black/35 border-military-border hover:bg-military-highlight hover:border-military-accent text-zinc-400"
                    }`}
                  >
                    <span className="font-mono font-bold text-xs">{dayNum}</span>
                    
                    {/* Event indicators dots / tags inside the cell */}
                    <div className="flex gap-0.5 justify-center w-full min-h-[5px] mt-1">
                      {dayEvents.slice(0, 3).map((e, eidx) => {
                        let dotColor = "bg-zinc-400";
                        if (e.type === "exam") dotColor = "bg-red-500";
                        else if (e.type === "simulated") dotColor = "bg-military-accent";
                        else if (e.type === "taf") dotColor = "bg-emerald-400";
                        else if (e.type === "review") dotColor = "bg-blue-400";
                        else if (e.type === "essay") dotColor = "bg-purple-400";
                        return (
                          <div 
                            key={eidx} 
                            className={`w-1.5 h-1.5 rounded-full ${dotColor} ${e.completed ? "opacity-30" : ""}`}
                            title={e.title}
                          ></div>
                        );
                      })}
                      {dayEvents.length > 3 && (
                        <div className="text-[7px] font-bold text-zinc-400 font-mono">+</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick date display context info */}
            <div className="mt-4 bg-black/40 border border-military-border rounded-xl p-3 text-xs font-mono text-zinc-300 flex items-center justify-between">
              <span>Foco selecionado: <strong>{new Date(selectedDate + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</strong></span>
              {selectedDate === "2026-05-22" && <span className="text-military-accent animate-pulse font-extrabold">🎖️ Data Operacional de Hoje</span>}
            </div>

          </div>

          {/* Right column: Target Day detailed task planner & Add Task form (Col-5) */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            
            {/* 1. Add Task Form */}
            <div className="bg-military-card border border-military-border rounded-xl p-4 shadow-lg">
              <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-military-border pb-2 mb-3 flex items-center gap-1">
                <ListPlus className="w-4 h-4 text-military-accent" />
                ESCALAR NOVA MATÉRIA / TAREFA
              </h4>
              
              <form onSubmit={handleAddNewEvent} className="space-y-3.5">
                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Título da Atividade</label>
                  <input
                    type="text"
                    required
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="Ex: Simulado Geral de Redação"
                    className="w-full bg-black/40 border border-military-border rounded px-3 py-2 text-xs text-zinc-100 placeholder-zinc-700 focus:border-military-accent focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Tipo de Ação</label>
                    <select
                      value={newEventType}
                      onChange={(e) => setNewEventType(e.target.value as PlannerEventType)}
                      className="w-full bg-black/40 border border-military-border rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:border-military-accent focus:outline-none"
                    >
                      <option value="review">Revisão</option>
                      <option value="exam">Prova Oficial</option>
                      <option value="simulated">Simulado</option>
                      <option value="taf">Físico - TAF</option>
                      <option value="essay">Redação</option>
                      <option value="rest">Descanso</option>
                      <option value="appointment">Atividade</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Prioridade</label>
                    <select
                      value={newEventPriority}
                      onChange={(e) => setNewEventPriority(e.target.value as PriorityType)}
                      className="w-full bg-black/40 border border-military-border rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:border-military-accent focus:outline-none"
                    >
                      <option value="low">Baixa</option>
                      <option value="medium">Média</option>
                      <option value="high">Alta / Crítica</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-military-accent hover:bg-military-accent-hover text-black font-bold font-sans uppercase text-xs py-2.5 rounded transition duration-200 shadow cursor-pointer"
                >
                  Confirmar Cadastro no Calendário
                </button>
              </form>
            </div>

            {/* 2. Tasks List in current Selected Day */}
            <div className="bg-military-card border border-military-border rounded-xl p-4 shadow-lg flex-1 flex flex-col">
              <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-military-border pb-2 mb-3">
                MISSÕES DESTE DIA ({currentSelectedEvents.length})
              </h4>

              {currentSelectedEvents.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-zinc-550 border border-dashed border-military-border rounded-xl bg-black/10">
                  <CalendarDays className="w-10 h-10 text-zinc-700 mb-2" />
                  <p className="text-xs font-mono text-zinc-400">Quartel Limpo!</p>
                  <p className="text-[10px] mt-0.5 text-zinc-550">Nenhuma missão escalada para esta data.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                  {currentSelectedEvents.map((ev) => {
                    const typeDef = eventTypesDef[ev.type] || eventTypesDef.appointment;

                    return (
                      <div
                        key={ev.id}
                        className={`border rounded-xl p-3 flex items-center justify-between gap-3 ${typeDef.bg} ${typeDef.border} transition duration-250`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          {/* Toggle checkboxes */}
                          <button
                            onClick={() => handleToggleEvent(ev.id)}
                            className="text-zinc-400 hover:text-military-accent mt-0.5 flex-shrink-0 cursor-pointer"
                          >
                            {ev.completed ? (
                              <CheckSquare className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Square className="w-5 h-5 text-zinc-650" />
                            )}
                          </button>
                          
                          <div className="min-w-0">
                            <h5 className={`text-xs font-extrabold text-zinc-150 leading-tight ${ev.completed ? "line-through text-zinc-550" : ""}`}>
                              {ev.title}
                            </h5>
                            
                            <div className="flex flex-wrap gap-1.5 mt-1 items-center">
                              <span className={`text-[9px] font-bold font-mono px-1 rounded uppercase bg-black/40 border border-military-border ${typeDef.color}`}>
                                {typeDef.label}
                              </span>
                              
                              <span className={`text-[8px] font-bold font-mono px-1 border capitalize rounded bg-black/40 border-military-border text-zinc-400`}>
                                {ev.priority === "high" ? "🚨 Alta" : ev.priority === "medium" ? "Média" : "Baixa"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Trash actions */}
                        <button
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="text-zinc-500 hover:text-red-400 p-1 hover:bg-red-950/20 rounded transition cursor-pointer"
                          title="Remover Atividade"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      ) : (
        /* Agenda view format: full list sequentially ordered */
        <div className="bg-military-card border border-military-border rounded-xl p-5 shadow-lg max-w-4xl mx-auto">
          <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-military-border pb-3 mb-4 flex items-center justify-between">
            <span>PAINEL INTEGRADO DE MISSÕES CRONOLÓGICAS ({allEventsOrdered.length})</span>
            <span className="text-[10px] font-mono text-zinc-500 font-normal">Sincronizado</span>
          </h4>

          {allEventsOrdered.length === 0 ? (
            <div className="text-center py-12 text-zinc-550 bg-black/10 border border-dashed border-military-border rounded-xl">
              <CalendarDays className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
              <p className="text-sm font-mono text-zinc-400">Quartel sem obrigações ativas!</p>
              <p className="text-xs mt-1 text-zinc-550">Volte para o modo calendário para escalar novas metas e simulados.</p>
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
              {allEventsOrdered.map((ev) => {
                const typeDef = eventTypesDef[ev.type] || eventTypesDef.appointment;
                const formattedDate = new Date(ev.date + "T00:00:00").toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "short"
                });

                return (
                  <div
                    key={ev.id}
                    className={`border rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      ev.completed ? "bg-black/20 border-military-border opacity-70" : `${typeDef.bg} ${typeDef.border}`
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Formatted absolute date block */}
                      <div className="bg-black/40 border border-military-border rounded-lg p-1.5 text-center w-12 flex-shrink-0 flex flex-col items-center justify-center font-mono select-none">
                        <span className="text-[9px] text-zinc-500 uppercase h-3 truncate inline-block">2026</span>
                        <span className="text-sm font-black text-military-accent leading-none mt-0.5">{formattedDate.split(" ")[0]}</span>
                        <span className="text-[8px] text-zinc-400 uppercase font-bold">{formattedDate.split(" ")[2]}</span>
                      </div>

                      {/* Info details */}
                      <div>
                        <h5 className={`text-sm font-bold text-zinc-150 ${ev.completed ? "line-through text-zinc-650" : ""}`}>
                          {ev.title}
                        </h5>
                        
                        <div className="flex flex-wrap gap-1.5 mt-1.5 items-center">
                          <button
                            onClick={() => handleToggleEvent(ev.id)}
                            className="text-xs bg-black/40 border border-military-border rounded px-2 py-0.5 text-zinc-300 hover:text-military-accent hover:bg-military-highlight transition flex items-center gap-1.5 cursor-pointer"
                          >
                            {ev.completed ? (
                              <>
                                <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-emerald-500 font-bold text-[10px]">Padrão Executado</span>
                              </>
                            ) : (
                              <>
                                <Square className="w-3.5 h-3.5" />
                                <span className="text-[10px]">Concluir Missão</span>
                              </>
                            )}
                          </button>

                          <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded uppercase bg-black/40 border border-military-border ${typeDef.color}`}>
                            {typeDef.label}
                          </span>
                          
                          <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 border rounded capitalize bg-black/40 border-military-border text-zinc-400`}>
                            Prioridade: {ev.priority}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Left corner triggers */}
                    <div className="flex items-center justify-end border-t border-military-border/20 sm:border-t-0 pt-2 sm:pt-0">
                      <button
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="text-zinc-500 hover:text-red-400 p-1.5 hover:bg-red-950/20 rounded transition cursor-pointer"
                        title="Demitir Missão"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
