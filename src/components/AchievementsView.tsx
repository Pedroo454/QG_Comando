import React, { useMemo } from "react";
import { CadetProgress, Achievement } from "../types";
import { Award, Trophy, Lock, ShieldCheck, Zap, Sparkles, Star, Calendar } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface AchievementsViewProps {
  progress: CadetProgress;
  soundOn: boolean;
}

export default function AchievementsView({ progress, soundOn }: AchievementsViewProps) {
  
  // Hardcoded total system medals to provide locked benchmarks
  const systemAchievements = useMemo(() => {
    return [
      {
        id: "ach1",
        title: "Primeiro Passo",
        description: "Dado ao cadastrar sua primeira sessão de papiro de estudos na Central.",
        icon: "🎖️",
        color: "from-amber-600 to-amber-500",
        border: "border-amber-500"
      },
      {
        id: "ach2",
        title: "Operação Alvorada",
        description: "Concedido ao iniciar seu adestramento e plano físico TAF.",
        icon: "🏃",
        color: "from-teal-600 to-emerald-500",
        border: "border-teal-500"
      },
      {
        id: "medal_espcex",
        title: "Doutrina EsPCEx",
        description: "Sincronizou com o plano de estudos táticos oficiais da EsPCEx.",
        icon: "🛡️",
        color: "from-blue-600 to-indigo-500",
        border: "border-blue-500"
      },
      {
        id: "medal_esa",
        title: "Guerreiro da ESA",
        description: "Sincronizou com o plano de estudos táticos da Escola de Sargentos das Armas.",
        icon: "⚔️",
        color: "from-purple-600 to-pink-500",
        border: "border-purple-500"
      },
      {
        id: "medal_pmsp",
        title: "Patrulheiro PMSP",
        description: "Sincronizou com as diretrizes táticas policias militares da PMSP.",
        icon: "🚓",
        color: "from-slate-600 to-slate-400",
        border: "border-slate-500"
      },
      {
        id: "medal_enem",
        title: "Vestibular Amplo",
        description: "Sincronizou com as metas de proficiência gerais do ENEM.",
        icon: "🎓",
        color: "from-red-600 to-orange-500",
        border: "border-red-500"
      }
    ];
  }, []);

  const unlockedMap = useMemo(() => {
    const map: Record<string, Achievement> = {};
    (progress.achievements || []).forEach(a => {
      map[a.id] = a;
    });
    return map;
  }, [progress]);

  const unlockedCount = useMemo(() => {
    return Object.keys(unlockedMap).length;
  }, [unlockedMap]);

  const percentage = useMemo(() => {
    if (systemAchievements.length === 0) return 0;
    return Math.round((unlockedCount / systemAchievements.length) * 100);
  }, [unlockedCount, systemAchievements]);

  return (
    <div className="space-y-6" id="achievements-section">
      
      {/* 1. Header controls tab */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
        <h3 className="text-lg font-bold font-sans text-zinc-100 flex items-center gap-2">
          <Trophy className="text-amber-500 w-5 h-5 animate-pulse" />
          Galeria de Medalhas & Conquistas do Cadete
        </h3>
        <p className="text-xs text-zinc-400 font-mono">
          Suas ações na Central (papiro de matérias, execução de simulados, redações corrigidas e treinos do TAF) rendem medalhas oficiais de honra.
        </p>
      </div>

      {/* Completion stats widget */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-lg max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">PROFICIÊNCIA CORPORATIVA GERAL</span>
          <h4 className="text-base font-extrabold text-zinc-100 mt-1">Taxa de Adestramento das Forças</h4>
          <p className="text-xs text-zinc-550 font-mono mt-0.5">Desbloqueie tarefas de editais e complete papiro para forjar todas as medalhas.</p>
        </div>

        <div className="w-full sm:w-48 space-y-1.5 flex-shrink-0">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-zinc-400">Progresso</span>
            <span className="text-amber-500 font-bold">{unlockedCount} de {systemAchievements.length} ({percentage}%)</span>
          </div>

          <div className="h-2.5 bg-zinc-950 rounded-full w-full overflow-hidden border border-zinc-850 relative">
            <div 
              className={`h-full rounded-full bg-gradient-to-r from-olive-850 to-amber-500`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Grid of system achievements catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="achievements-grid">
        {systemAchievements.map((item) => {
          const unlockedInfo = unlockedMap[item.id];
          const isUnlocked = !!unlockedInfo;

          return (
            <div
              key={item.id}
              className={`border-2 rounded-2xl overflow-hidden p-4.5 flex items-start gap-4 transition duration-300 relative ${
                isUnlocked
                  ? "bg-gradient-to-br from-zinc-900/60 to-zinc-900 border-amber-500/30"
                  : "bg-zinc-950/40 border-zinc-900 opacity-60 filter grayscale"
              }`}
            >
              {/* Unlocked light indicator badge */}
              {isUnlocked && (
                <div className="absolute top-2.5 right-2.5 text-amber-500" title="Medalha Conquistada!">
                  <Sparkles className="w-4 h-4 animate-ping" />
                </div>
              )}

              {/* Icon frame */}
              <div className={`w-14 h-14 bg-zinc-950 rounded-2xl border flex items-center justify-center text-3xl flex-shrink-0 select-none shadow ${
                isUnlocked ? `${item.border} text-zinc-100` : "border-zinc-850 text-zinc-650"
              }`}>
                {isUnlocked ? item.icon : <Lock className="w-5 h-5 text-zinc-700" />}
              </div>

              {/* Text descriptions */}
              <div className="space-y-1 min-w-0">
                <h4 className={`text-sm font-black tracking-tight leading-tight ${isUnlocked ? "text-amber-500" : "text-zinc-500"}`}>
                  {item.title}
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                  {item.description}
                </p>

                {isUnlocked ? (
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-450 pt-1 leading-none">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Conquistado em: {unlockedInfo.unlockedAt ? new Date(unlockedInfo.unlockedAt).toLocaleDateString("pt-BR") : "2026-05-22"}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-[9px] font-mono text-zinc-600 pt-1 leading-none">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Requisito pendente</span>
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
