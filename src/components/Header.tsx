import React from "react";
import { User, CadetProgress } from "../types";
import { Volume2, VolumeX, Shield, LogOut, Award, Star, Menu } from "lucide-react";
import { playMartialBeep } from "../utils/audio";

interface HeaderProps {
  user: User | null;
  progress: CadetProgress | null;
  soundOn: boolean;
  musicOn: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onLogout: () => void;
  onOpenMobileSidebarOnApp: () => void;
}

export default function Header({
  user,
  progress,
  soundOn,
  musicOn,
  onToggleSound,
  onToggleMusic,
  onLogout,
  onOpenMobileSidebarOnApp
}: HeaderProps) {
  
  // Calculate dynamic cadet military rank based on cumulative hours studied
  const getRank = () => {
    if (!progress || !progress.studyLogs) return { name: "Recruta Alistado", color: "text-zinc-400 bg-zinc-800", stars: 0 };
    const totalMinutes = progress.studyLogs.reduce((acc, log) => acc + log.durationMinutes, 0);
    const hours = totalMinutes / 60;

    if (hours === 0) return { name: "Recruta Alistado", color: "text-zinc-500 bg-zinc-900 border-zinc-700", stars: 0 };
    if (hours < 5) return { name: "Cadete Aluno", color: "text-emerald-400 bg-emerald-950 border-emerald-800", stars: 1 };
    if (hours < 15) return { name: "Cabo Instrumentista", color: "text-teal-400 bg-teal-950 border-teal-800", stars: 2 };
    if (hours < 30) return { name: "Sargento de Infantaria", color: "text-cyan-400 bg-cyan-950 border-cyan-800", stars: 3 };
    if (hours < 50) return { name: "Tenente Acadêmico", color: "text-indigo-400 bg-indigo-950 border-indigo-800", stars: 4 };
    return { name: "General da Aprovação", color: "text-amber-400 bg-amber-950 border-amber-500 font-bold", stars: 5 };
  };

  const rank = getRank();

  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  return (
    <header className="bg-military-card border-b border-military-border text-zinc-100 shadow-md sticky top-0 z-50 px-4 py-3" id="app-header">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Emblem */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="bg-military-highlight p-2 rounded-lg border border-military-border flex items-center justify-center">
              <Shield className="w-6 h-6 text-military-accent fill-military-accent" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-sans tracking-wider text-white flex items-center gap-1.5">
                <span>MISSÃO APROVAÇÃO</span>
                <span className="text-xs px-1.5 py-0.5 bg-military-accent text-black font-black rounded uppercase tracking-widest text-[9px]">
                  Exército BR
                </span>
              </h1>
              <p className="text-xs text-[#D4AF37] font-mono italic">Central do Cadete v2.0</p>
            </div>
          </div>

          {/* Hamburger active trigger for small screen layout */}
          <button
            onClick={() => handleActionWithBeep(onOpenMobileSidebarOnApp)}
            className="p-2 border border-military-border bg-military-highlight rounded-lg text-gray-400 hover:text-white lg:hidden block"
            title="Menu de Navegação"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Rank and Exam Target info */}
        {user && (
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
            {/* Target Exam Indicator */}
            <div className="bg-military-highlight border border-military-border rounded px-3 py-1.5 flex items-center gap-2 text-xs">
              <span className="text-gray-400 uppercase font-mono">Alvo:</span>
              <span className="font-extrabold text-military-accent tracking-wide">{user.targetExam}</span>
            </div>

            {/* Rank badge */}
            <div className={`px-3 py-1 rounded border flex items-center gap-2 text-xs select-none ${rank.color}`}>
              <Award className="w-4 h-4 text-military-accent" />
              <div className="flex flex-col">
                <span className="font-bold tracking-tight">{rank.name}</span>
                <div className="flex gap-0.5 mt-0.5 justify-center">
                  {Array.from({ length: rank.stars }).map((_, i) => (
                    <Star key={i} className="w-2.5 h-2.5 text-military-accent fill-military-accent" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Operational Controllers */}
        <div className="flex items-center gap-2">
          {/* Subtle sound effects toggle */}
          <button
            onClick={() => handleActionWithBeep(onToggleSound)}
            className={`p-2 rounded-lg border ${
              soundOn 
                ? "bg-military-highlight border-military-border text-military-accent hover:bg-military-card" 
                : "bg-military-card border-military-border text-gray-500 hover:bg-military-highlight"
            } transition duration-200 cursor-pointer`}
            title={soundOn ? "Desativar efeitos sonoros" : "Ativar efeitos sonoros táticos"}
            id="sound-fx-toggle"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* BACKGROUND MARCH SYNTHETIC OPTIONAL SOUND */}
          <button
            onClick={() => handleActionWithBeep(onToggleMusic)}
            className={`px-3 py-2 text-xs font-mono rounded-lg border ${
              musicOn
                ? "bg-military-highlight border-military-accent text-military-accent font-semibold"
                : "bg-military-card border-military-border text-gray-500 hover:bg-military-highlight"
            } transition duration-200 flex items-center gap-1.5 cursor-pointer`}
            title={musicOn ? "Desligar marcha militar de fundo" : "Ativar marcha militar sintetizada"}
            id="martial-cadence-toggle"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${musicOn ? "bg-military-accent animate-pulse" : "bg-zinc-700"}`}></span>
            MARCHA {musicOn ? "ATIVA" : "DESL"}
          </button>

          {user && (
            <button
              onClick={() => handleActionWithBeep(onLogout)}
              className="p-2 text-zinc-450 hover:text-red-400 bg-military-card hover:bg-red-950/40 border border-military-border hover:border-red-900 rounded-lg transition duration-200 cursor-pointer"
              title="Encerrar Patrulha (Logout)"
              id="logout-btn"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
