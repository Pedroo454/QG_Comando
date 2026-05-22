import React, { useState, useMemo } from "react";
import { CadetProgress, TafLog, TafGoals, PhysicalExerciseType } from "../types";
import { Award, Dumbbell, Trophy, Calendar, Plus, Trash2, Heart, ShieldAlert, CheckCircle, TrendingUp } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface TafViewProps {
  progress: CadetProgress;
  soundOn: boolean;
  onSaveProgress: (updated: CadetProgress) => void;
}

export default function TafView({ progress, soundOn, onSaveProgress }: TafViewProps) {
  
  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  const [exercise, setExercise] = useState<PhysicalExerciseType>("pushups");
  const [count, setCount] = useState(30);
  const [distanceKm, setDistanceKm] = useState(2.4);
  const [durationSeconds, setDurationSeconds] = useState(720); // 12 minutes
  const [notes, setNotes] = useState("");

  // Targets edits State
  const [openSettings, setOpenSettings] = useState(false);
  const [goalPushups, setGoalPushups] = useState(progress.tafGoals?.pushups || 42);
  const [goalSitups, setGoalSitups] = useState(progress.tafGoals?.situps || 48);
  const [goalRunningKm, setGoalRunningKm] = useState(progress.tafGoals?.runningKm || 2.4);
  const [goalRunningSec, setGoalRunningSec] = useState(progress.tafGoals?.runningTimeSeconds || 720);
  const [goalPullups, setGoalPullups] = useState(progress.tafGoals?.pullups || 6);

  const formatTime = (sec: number) => {
    const min = Math.floor(sec / 60);
    const leftSec = sec % 60;
    return `${min}:${String(leftSec).padStart(2, "0")} min`;
  };

  // Submit physical log
  const handleAddTafLog = (e: React.FormEvent) => {
    e.preventDefault();

    const newLog: TafLog = {
      id: "taf_" + Date.now(),
      date: "2026-05-22", // Today
      exercise,
      count: exercise === "running" ? 0 : Number(count),
      runningDistanceKm: exercise === "running" ? Number(distanceKm) : undefined,
      durationSeconds: exercise === "running" ? Number(durationSeconds) : undefined,
      notes: notes.trim() || undefined
    };

    // Unlock special early physical training badge
    let achievements = [...(progress.achievements || [])];
    if (achievements.length === 0 || !achievements.some(a => a.id === "ach2")) {
      achievements.push({
        id: "ach2",
        title: "Operação Alvorada",
        description: "Registrou o primeiro monitoramento físico do TAF na Central.",
        unlockedAt: new Date().toISOString()
      });
    }

    const updatedTaf = [...(progress.taf || []), newLog];
    onSaveProgress({
      ...progress,
      taf: updatedTaf,
      achievements
    });

    setNotes("");
    if (soundOn) playMartialBeep("success");
  };

  // Delete physical log
  const handleDeleteTafLog = (logId: string) => {
    const updatedTaf = (progress.taf || []).filter(item => item.id !== logId);
    onSaveProgress({
      ...progress,
      taf: updatedTaf
    });
    if (soundOn) playMartialBeep("fail");
  };

  // Save new physical benchmarks
  const handleUpdateGoals = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedGoals: TafGoals = {
      pushups: Number(goalPushups),
      situps: Number(goalSitups),
      runningKm: Number(goalRunningKm),
      runningTimeSeconds: Number(goalRunningSec),
      pullups: Number(goalPullups)
    };

    onSaveProgress({
      ...progress,
      tafGoals: updatedGoals
    });

    setOpenSettings(false);
    if (soundOn) playMartialBeep("success");
  };

  // Audit current top logs versus Brazilian Army standards (EsPCEx minimum standard checklist)
  const auditResults = useMemo(() => {
    const list = progress.taf || [];
    
    // Get maximum quantities achieved per drill
    const maxPushups = Math.max(...list.filter(item => item.exercise === "pushups").map(item => item.count), 0);
    const maxSitups = Math.max(...list.filter(item => item.exercise === "situps").map(item => item.count), 0);
    const maxPullups = Math.max(...list.filter(item => item.exercise === "pullups").map(item => item.count), 0);

    // Running check (shortest time is cleanest, or largest distance)
    const runLogs = list.filter(item => item.exercise === "running");
    let topRunKm = 0;
    let topRunTimeSec = 99999;
    if (runLogs.length > 0) {
      topRunKm = Math.max(...runLogs.map(r => r.runningDistanceKm || 0), 0);
      topRunTimeSec = Math.min(...runLogs.map(r => r.durationSeconds || 99999), 99999);
    }

    // EsPCEx official minimum male references:
    // Pushups: 30 reps, Situps: 42 reps, Pullups: 3 reps, Running: 2.4k in 12:00
    const miniRefs = { pushups: 30, situps: 42, pullups: 3, runningDistance: 2.4, runningTime: 720 };

    const pushupsStatus = maxPushups >= miniRefs.pushups ? "APPROVED" : maxPushups > 0 ? "FAILED" : "PENDING";
    const situpsVerified = maxSitups >= miniRefs.situps ? "APPROVED" : maxSitups > 0 ? "FAILED" : "PENDING";
    const pullupsStatus = maxPullups >= miniRefs.pullups ? "APPROVED" : maxPullups > 0 ? "FAILED" : "PENDING";

    let runningStatus = "PENDING";
    if (topRunKm > 0) {
      if (topRunKm >= miniRefs.runningDistance && topRunTimeSec <= miniRefs.runningTime) {
        runningStatus = "APPROVED";
      } else {
        runningStatus = "FAILED";
      }
    }

    return {
      maxPushups,
      maxSitups,
      maxPullups,
      topRunKm,
      topRunTimeSec,
      pushupsStatus,
      situpsVerified,
      pullupsStatus,
      runningStatus,
      miniRefs
    };
  }, [progress]);

  const exerciseLabel = {
    pushups: "Flexão de Braço (Solo)",
    running: "Corrida Aeróbica (12 minutos)",
    situps: "Abdominal Remador",
    pullups: "Flexão na Barra Fixa"
  };

  return (
    <div className="space-y-6" id="taf-section">
      
      {/* 1. Header controls tab */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold font-sans text-zinc-100 flex items-center gap-2">
            <Dumbbell className="text-amber-500 w-5 h-5 animate-bounce" style={{ animationDuration: "3s" }} />
            Modo TAF (Teste de Aptidão Física)
          </h3>
          <p className="text-xs text-zinc-400 font-mono">
            A aprovação acadêmica vai de mãos dadas com a aprovação atlética. Monitore seus exercícios militares regulamentares.
          </p>
        </div>

        {/* Settings button */}
        <button
          onClick={() => handleActionWithBeep(() => setOpenSettings(!openSettings))}
          className="px-3 py-1.5 text-xs font-mono rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-455 hover:bg-zinc-850 hover:text-zinc-200 transition text-center"
        >
          {openSettings ? "Fechar Metas" : "Editar Suas Metas TAF"}
        </button>
      </div>

      {openSettings && (
        /* GOALS SETTINGS EDITOR SUBFORM */
        <div className="bg-zinc-950 border border-amber-500/60 p-4.5 rounded-2xl max-w-2xl mx-auto">
          <h4 className="text-xs font-black font-mono text-amber-500 uppercase border-b border-zinc-90 w-fit pb-1 mb-3.5">
            CALIBRAR SUAS METAS DO DIA DO EXAME
          </h4>

          <form onSubmit={handleUpdateGoals} className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 items-end">
            <div>
              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Flexões Solo</label>
              <input
                type="number"
                required
                value={goalPushups}
                onChange={(e) => setGoalPushups(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 text-center"
              />
            </div>

            <div>
              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Abominais</label>
              <input
                type="number"
                required
                value={goalSitups}
                onChange={(e) => setGoalSitups(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 text-center"
              />
            </div>

            <div>
              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Barras Fixas</label>
              <input
                type="number"
                required
                value={goalPullups}
                onChange={(e) => setGoalPullups(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 text-center"
              />
            </div>

            <div>
              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Corrida (Km)</label>
              <input
                type="number"
                step="0.1"
                required
                value={goalRunningKm}
                onChange={(e) => setGoalRunningKm(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 text-center"
              />
            </div>

            <div>
              <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block mb-0.5">Corrida (Seg)</label>
              <input
                type="number"
                required
                value={goalRunningSec}
                onChange={(e) => setGoalRunningSec(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 text-center"
                title={`${formatTime(goalRunningSec)}`}
              />
            </div>

            <button
              type="submit"
              className="col-span-2 sm:col-span-5 bg-gradient-to-r from-olive-850 to-olive-500 border border-amber-500 text-zinc-950 font-bold font-mono text-xs py-1.5 rounded transition"
            >
              Arquivar Parâmetros de Metas
            </button>
          </form>
        </div>
      )}

      {/* Grid of logger & Standard verification Aprovómetro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Physical drill Logger (Col-5) */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-lg h-fit">
          <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-2.5 mb-4 flex items-center gap-1">
            <Plus className="w-4 h-4 text-olive-500 animate-pulse" />
            REGISTRAR ADESÃO ATLAS (TAF)
          </h4>

          <form onSubmit={handleAddTafLog} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-zinc-450 uppercase tracking-wider block mb-1">Escolha o Exercício Efetuado</label>
              <select
                value={exercise}
                onChange={(e) => setExercise(e.target.value as PhysicalExerciseType)}
                className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
              >
                <option value="pushups">Flexão de Braço (Solo)</option>
                <option value="situps">Abdominais Remador</option>
                <option value="pullups">Barra Fixa (Força Estática)</option>
                <option value="running">Corrida Aeróbica</option>
              </select>
            </div>

            {/* Conditional fields based on type */}
            {exercise !== "running" ? (
              <div>
                <label className="text-[10px] font-mono text-zinc-455 uppercase tracking-wider block mb-1">Repetições Executadas (Requisito Limpo)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="150"
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[10px] font-mono text-zinc-455 uppercase tracking-wider block mb-1">Distância (KM)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.1"
                    max="10"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-zinc-455 uppercase tracking-wider block mb-1">Tempo Total (Segundos)</label>
                  <input
                    type="number"
                    required
                    min="30"
                    max="3600"
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
                    title={`${formatTime(durationSeconds)}`}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] font-mono text-zinc-455 uppercase tracking-wider block mb-1">Anotações extras de cansaço ou local</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Treino realizado em pista de barro sob sol forte. Senti dores na escápula..."
                rows={2}
                className="w-full bg-zinc-950 border border-zinc-850 rounded px-3 py-1.5 text-xs text-zinc-100 focus:outline-none resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-olive-850 to-olive-500 hover:from-olive-750 hover:to-amber-550 border border-amber-500 text-zinc-950 font-bold font-mono text-xs py-2 rounded transition shadow"
            >
              Registrar Treino e Evoluir
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Official audit verificator (Aprovômetro Col-7) */}
        <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between space-y-5">
          <div>
            <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-2.5 mb-3 flex items-center gap-1.5 text-amber-500">
              <Trophy className="w-4 h-4 fill-amber-500" />
              APROVÔMETRO REGULAMENTAR MILITAR
            </h4>
            <p className="text-xs text-zinc-455 font-mono leading-relaxed mb-4">
              Comparamos os seus picos registrados de força contra as tabelas de referência de ingresso masculino descritas em exames da EsPCEx/ESA:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Pushups verified */}
              <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-mono text-zinc-500 font-bold">FLEXÃO BRASIL</span>
                  <div className="text-sm font-bold mt-1 text-zinc-200">
                    Seu recorde: <strong className="text-amber-500">{auditResults.maxPushups}</strong> de {auditResults.miniRefs.pushups} reps
                  </div>
                </div>

                <div className="text-right">
                  {auditResults.pushupsStatus === "APPROVED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-emerald-950 text-emerald-450 border border-emerald-900">Aprovado</span>
                  ) : auditResults.pushupsStatus === "FAILED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-red-950 text-red-400 border border-red-900 animate-pulse">Abaixo</span>
                  ) : (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase bg-zinc-900 text-zinc-650">Sem dados</span>
                  )}
                </div>
              </div>

              {/* Situps verified */}
              <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-mono text-zinc-500 font-bold">ABDOMINAIS REMADOR</span>
                  <div className="text-sm font-bold mt-1 text-zinc-200">
                    Seu recorde: <strong className="text-amber-500">{auditResults.maxSitups}</strong> de {auditResults.miniRefs.situps} reps
                  </div>
                </div>

                <div className="text-right">
                  {auditResults.situpsVerified === "APPROVED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-emerald-950 text-emerald-450 border border-emerald-900">Aprovado</span>
                  ) : auditResults.situpsVerified === "FAILED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-red-950 text-red-100 border border-red-900 animate-pulse">Abaixo</span>
                  ) : (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase bg-zinc-900 text-zinc-650">Sem dados</span>
                  )}
                </div>
              </div>

              {/* Pullups verified */}
              <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-mono text-zinc-500 font-bold">BARRAS FIXAS</span>
                  <div className="text-sm font-bold mt-1 text-zinc-200">
                    Seu recorde: <strong className="text-amber-500">{auditResults.maxPullups}</strong> de {auditResults.miniRefs.pullups} reps
                  </div>
                </div>

                <div className="text-right">
                  {auditResults.pullupsStatus === "APPROVED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-emerald-950 text-emerald-450 border border-emerald-900">Aprovado</span>
                  ) : auditResults.pullupsStatus === "FAILED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-red-950 text-red-100 border border-red-900 animate-pulse">Abaixo</span>
                  ) : (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase bg-zinc-900 text-zinc-650">Sem dados</span>
                  )}
                </div>
              </div>

              {/* Running verified */}
              <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-mono text-zinc-500 font-bold">CORRIDA (12 MIN)</span>
                  <div className="text-[11px] font-semibold mt-1 text-zinc-200">
                    Sua marca: <strong className="text-amber-500">{auditResults.topRunKm > 0 ? `${auditResults.topRunKm}K` : "—"}</strong>{" "}
                    {auditResults.topRunKm > 0 && `em ${formatTime(auditResults.topRunTimeSec)}`}
                  </div>
                </div>

                <div className="text-right">
                  {auditResults.runningStatus === "APPROVED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-emerald-950 text-emerald-450 border border-emerald-900">Aprovado</span>
                  ) : auditResults.runningStatus === "FAILED" ? (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-black bg-red-950 text-red-100 border border-red-900 animate-pulse">Reprovado</span>
                  ) : (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded uppercase bg-zinc-900 text-zinc-650">Sem dados</span>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Warning notes or congrats on bottom of aprovômetro */}
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-900 text-[11px] font-mono text-zinc-400 flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-red-500 animate-pulse flex-shrink-0" />
            <span>
              O TAF possui caráter **eliminatório**. Treinar com rigor e antecedência é a marca de um cadete disciplinado. Mantenha os treinos no planner.
            </span>
          </div>

        </div>

      </div>

      {/* 3. History listing of physical drills logged */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg" id="taf-history-box">
        <h4 className="text-sm font-bold font-mono text-zinc-200 border-b border-zinc-850 pb-3 mb-4 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-amber-500" />
          HISTÓRICO OPERATIVO DE EVOLUÇÃO FÍSICA ({progress.taf?.length || 0})
        </h4>

        {!progress.taf || progress.taf.length === 0 ? (
          <div className="text-center py-10 text-zinc-550 border border-dashed border-zinc-850 bg-zinc-950/20 rounded-xl">
            <Dumbbell className="w-10 h-10 text-zinc-750 mx-auto mb-2" />
            <span className="text-sm font-mono block">Caderneta de TAF Vazia!</span>
            <span className="text-xs text-zinc-600 mt-1 block">Comece registrando suas flexões ou corridas hoje para mapear sua aptidão atlética.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[...(progress.taf || [])].reverse().map((item) => (
              <div 
                key={item.id}
                className="bg-zinc-950 border border-zinc-850 p-3.5 rounded-xl flex items-center justify-between gap-3 hover:border-zinc-700 transition"
              >
                <div>
                  <span className="text-[10px] font-mono text-zinc-500">{item.date}</span>
                  <h5 className="text-xs font-extrabold text-zinc-200 mt-0.5">{exerciseLabel[item.exercise]}</h5>
                  
                  <div className="text-xs font-bold text-amber-500 font-mono mt-1">
                    {item.exercise === "running" ? (
                      <span>{item.runningDistanceKm} Km em {formatTime(item.durationSeconds || 0)}</span>
                    ) : (
                      <span>Rendimento: <strong>{item.count} repetições</strong></span>
                    )}
                  </div>
                  
                  {item.notes && (
                    <p className="text-[10px] text-zinc-450 italic mt-1 max-w-[170px] truncate" title={item.notes}>
                      Nota: {item.notes}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleDeleteTafLog(item.id)}
                  className="text-zinc-550 hover:text-red-400 p-1.5 hover:bg-red-950/20 rounded transition flex-shrink-0"
                  title="Apagar Filtro"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
