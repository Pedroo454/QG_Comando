import React, { useState, useEffect } from "react";
import { User, CadetProgress } from "./types";
import { playMartialBeep, startMarchLoop, stopMarchLoop } from "./utils/audio";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import PlannerView from "./components/PlannerView";
import StudiesView from "./components/StudiesView";
import FlashcardsView from "./components/FlashcardsView";
import DoubtsView from "./components/DoubtsView";
import EssayView from "./components/EssayView";
import ConcursosView from "./components/ConcursosView";
import TafView from "./components/TafView";
import AchievementsView from "./components/AchievementsView";
import { 
  ShieldAlert, ShieldCheck, Dumbbell, Trophy, BookOpen, 
  HelpCircle, Award, PenTool, Calendar, LayoutDashboard, Menu, X, Landmark, Lock, User as UserIcon
} from "lucide-react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<CadetProgress | null>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(false);

  const handleActionWithBeep = (action: () => void) => {
    if (soundOn) {
      playMartialBeep("click");
    }
    action();
  };

  // Background Marching Cadence automatic music sync
  useEffect(() => {
    if (musicOn) {
      startMarchLoop(0.03);
    } else {
      stopMarchLoop();
    }
    return () => stopMarchLoop();
  }, [musicOn]);

  // Auth screen inputs
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [targetExam, setTargetExam] = useState("EsPCEx");
  const [authFeedback, setAuthFeedback] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Mobile sidebar control
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check for saved session in localStorage on mounting
  useEffect(() => {
    const cachedUser = localStorage.getItem("cadet_session_user");
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        setUser(parsed);
        fetchProgress(parsed.username);
      } catch (err) {
        console.error("Estação inválida");
      }
    }
  }, []);

  // Sync / fetch Cadet progress from full-stack system backend
  const fetchProgress = async (uname: string) => {
    try {
      const response = await fetch(`/api/progress?username=${encodeURIComponent(uname)}`);
      const data = await response.json();
      if (data.success && data.progress) {
        setProgress(data.progress);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Sync update save progress to database backend
  const saveUpdatedProgress = async (updatedProgress: CadetProgress) => {
    if (!user) return;
    setProgress(updatedProgress);

    try {
      await fetch("/api/progress/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          progress: updatedProgress
        })
      });
    } catch (err) {
      console.error("Erro ao salvar progresso no servidor correspondido:", err);
    }
  };

  // Auth handler
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setAuthFeedback("Soldado, preencha as credenciais requeridas.");
      return;
    }

    setAuthLoading(true);
    setAuthFeedback("");

    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = authMode === "login" 
        ? { username: username.trim(), password: password.trim() }
        : { username: username.trim(), password: password.trim(), targetExam };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        const activeUser: User = data.user;
        setUser(activeUser);
        setProgress(data.progress);
        localStorage.setItem("cadet_session_user", JSON.stringify(activeUser));
        
        if (soundOn) {
          playMartialBeep("trumpet"); // Victorious greeting trumpet sound
        }
      } else {
        setAuthFeedback(data.error || "Operação vetada pela inteligência de segurança.");
      }
    } catch (err) {
      console.error(err);
      setAuthFeedback("Problemas de alcance de rede do quartel. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Target exam update
  const handleUpdateTargetExam = async (examName: string) => {
    if (!user) return;
    const updatedUser = { ...user, targetExam: examName };
    setUser(updatedUser);
    localStorage.setItem("cadet_session_user", JSON.stringify(updatedUser));
  };

  // Logout handler
  const handleLogout = () => {
    if (soundOn) playMartialBeep("fail");
    setUser(null);
    setProgress(null);
    localStorage.removeItem("cadet_session_user");
    setUsername("");
    setPassword("");
    setAuthFeedback("");
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard Inicial", icon: LayoutDashboard },
    { id: "planner", label: "Calendário / Planner", icon: Calendar },
    { id: "studies", label: "Papiro de Estudos", icon: BookOpen },
    { id: "flashcards", label: "Flashcards Gemini", icon: Trophy },
    { id: "doubts", label: "Bloco de Dúvidas", icon: HelpCircle },
    { id: "essay", label: "Redação com IA", icon: PenTool },
    { id: "concursos", label: "Concursos & Editais", icon: Award },
    { id: "taf", label: "Modo TAF Físico", icon: Dumbbell },
    { id: "achievements", label: "Conquistas & Medalhas", icon: ShieldCheck }
  ];

  // 1. Render Splash credential screen if unlogged
  if (!user || !progress) {
    return (
      <div className="min-h-screen bg-military-bg flex flex-col items-center justify-center p-4 selection:bg-military-accent selection:text-military-bg font-sans text-zinc-100">
        
        {/* Background elements decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(57,80,45,0.1),transparent_60%)] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,18,18,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(18,18,18,0.2)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

        <div className="w-full max-w-md bg-military-card border border-military-border rounded-2xl p-6 md:p-8 relative shadow-2xl z-10">
          
          {/* Accent decoration ribbon */}
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-military-highlight border border-military-accent px-4 py-1 rounded text-[10px] font-mono text-military-accent font-black tracking-widest uppercase">
            Sistema Oficial De Acesso
          </div>

          <div className="text-center space-y-2 mb-6 pt-2">
            <div className="w-16 h-16 bg-military-bg border border-military-accent text-military-accent rounded-2xl flex items-center justify-center font-black text-3xl mx-auto shadow-lg shadow-military-accent/10">
              ⚔️
            </div>
            <h1 className="text-xl md:text-2xl font-black font-sans uppercase tracking-tight text-white mb-1">
              Missão Aprovação
            </h1>
            <p className="text-xs text-military-accent font-mono italic">
              Central Integrada do Cadete • Papiro Tático 2026
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Nome do Operador (Usuário)</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ex: cadete.silva"
                  className="w-full bg-black/40 border border-military-border rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-700 focus:border-military-accent focus:outline-none pl-9"
                />
                <div className="absolute inset-y-0 left-3 flex items-center text-zinc-600">
                  <UserIcon className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Senha de Comando</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  className="w-full bg-black/40 border border-military-border rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-700 focus:border-military-accent focus:outline-none pl-9"
                />
                <div className="absolute inset-y-0 left-3 flex items-center text-zinc-650">
                  <Lock className="w-4 h-4" />
                </div>
              </div>
            </div>

            {authMode === "register" && (
              <div>
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-1">Qual o Concurso Escalar?</label>
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full bg-black/40 border border-military-border rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:border-military-accent focus:outline-none"
                >
                  <option value="EsPCEx">EsPCEx</option>
                  <option value="ESA">ESA</option>
                  <option value="EEAR">EEAR</option>
                  <option value="ENEM">ENEM</option>
                  <option value="Provão Paulista">Provão Paulista</option>
                  <option value="PMSP">PMSP (Polícia Militar)</option>
                  <option value="CFP-PMSP">CFP-PMSP</option>
                  <option value="Barro Branco">Barro Branco (CFO)</option>
                </select>
                <p className="text-[9px] text-military-accent font-mono mt-1">Isso vai predeterminar as matérias-chave da sua planilha.</p>
              </div>
            )}

            {authFeedback && (
              <div className="bg-red-950/20 border border-red-900 text-red-400 p-2.5 rounded-lg text-xs font-mono text-center">
                {authFeedback}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-military-accent hover:bg-military-accent-hover text-black font-black font-sans uppercase text-xs py-3 rounded-xl transition duration-155 flex justify-center items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {authLoading ? (
                <span>Acessando Linha de Trincheira...</span>
              ) : (
                <span>{authMode === "login" ? "Entrar na Central" : "Criar Matrícula Militar"}</span>
              )}
            </button>
          </form>

          {/* Toggle register login */}
          <div className="mt-5 border-t border-military-border pt-4 text-center">
            {authMode === "login" ? (
              <p className="text-xs text-gray-400">
                Ainda não possui matrícula?{" "}
                <button 
                  onClick={() => handleActionWithBeep(() => setAuthMode("register"))} 
                  className="text-military-accent font-bold underline hover:text-military-accent-hover ml-1 cursor-pointer"
                >
                  Cadastrar-se agora
                </button>
              </p>
            ) : (
              <p className="text-xs text-gray-400">
                Já possui uma matrícula ativa?{" "}
                <button 
                  onClick={() => handleActionWithBeep(() => setAuthMode("login"))} 
                  className="text-military-accent font-bold underline hover:text-military-accent-hover ml-1 cursor-pointer"
                >
                  Entrar na conta
                </button>
              </p>
            )}
          </div>

        </div>

        {/* Security instructions disclaimer */}
        <div className="mt-6 text-center text-zinc-600 text-[10px] max-w-xs leading-relaxed font-mono select-none">
          Estação de treinamento tático. Seus dados são salvos localmente e protegidos no servidor.
        </div>
      </div>
    );
  }

  // 2. Render Main Logged Cadets Dashboard frame
  return (
    <div className="min-h-screen bg-military-bg selection:bg-military-accent selection:text-military-bg text-zinc-200 font-sans flex flex-col">
      
      {/* Absolute background matrix meshes */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(60,80,45,0.06),transparent_50%)] pointer-events-none"></div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* SIDEBAR FOR DESKTOP */}
        <aside className="hidden lg:flex w-72 flex-col justify-between bg-military-card border-r border-military-border p-5 sticky top-0 h-screen select-none font-sans">
          
          {/* Logo brand */}
          <div className="space-y-1 pb-4 border-b border-military-border bg-military-highlight -mx-5 px-5 pt-1 mb-2">
            <h2 className="text-military-accent font-bold text-lg uppercase tracking-widest flex items-center gap-2">
              <span className="w-3 h-3 bg-military-accent rounded-full animate-pulse"></span>
              Missão Aprovação
            </h2>
            <p className="text-[10px] text-gray-400 mt-1 uppercase font-mono tracking-tighter">Central do Cadete v2.0</p>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleActionWithBeep(() => setActiveTab(item.id))}
                  className={`w-full flex items-center gap-3 p-3 rounded-md transition-colors text-left text-xs tracking-wider cursor-pointer font-sans font-semibold uppercase ${
                    isActive
                      ? "bg-military-highlight text-white border border-military-border"
                      : "text-gray-400 hover:bg-military-highlight hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-military-accent" : "text-gray-500"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User badge info at sidebar base */}
          <div className="pt-4 border-t border-military-border bg-military-highlight p-3 rounded-lg -mx-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-military-border to-military-accent rounded-full flex items-center justify-center font-bold text-black select-none text-sm">
                {(user.name || user.username || "CD").slice(0, 2).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{user.name || user.username}</p>
                <p className="text-[9px] text-military-accent uppercase tracking-tighter italic font-mono truncate">Rumo à {user.targetExam || "Aprovação"}</p>
              </div>
            </div>
          </div>

        </aside>

        {/* MOBILE SLIDE OVER menu overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 lg:hidden flex justify-start">
            <div className="w-11/12 max-w-[280px] bg-military-card h-full p-5 flex flex-col justify-between border-r border-military-border">
              
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-military-border">
                  <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-military-accent rounded-full animate-pulse"></span>
                    Central do Cadete
                  </h2>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-zinc-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5 pt-2">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleActionWithBeep(() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        })}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-md text-left text-xs font-semibold uppercase tracking-wider transition-colors ${
                          isActive
                            ? "bg-military-highlight border border-military-border text-white"
                            : "text-gray-400 hover:bg-military-highlight"
                        }`}
                      >
                        <Icon className="w-4 h-4 text-military-accent" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-military-border text-[10px] text-gray-500 font-mono">
                CADETE: {user.username}
              </div>

            </div>
          </div>
        )}

        {/* CORE MAIN WORKPLACE (Col-Right) */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Operative Header navbar */}
          <Header 
            user={user}
            soundOn={soundOn}
            musicOn={musicOn}
            progress={progress}
            onToggleSound={() => setSoundOn(!soundOn)}
            onToggleMusic={() => setMusicOn(!musicOn)}
            onLogout={handleLogout}
            onOpenMobileSidebarOnApp={() => setMobileMenuOpen(true)}
          />

          {/* Sub-View Route Routing switch logic */}
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
            
            {activeTab === "dashboard" && (
              <DashboardView 
                progress={progress}
                soundOn={soundOn}
                onNavigate={(tabId) => handleActionWithBeep(() => setActiveTab(tabId))}
              />
            )}

            {activeTab === "planner" && (
              <PlannerView 
                progress={progress}
                soundOn={soundOn}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "studies" && (
              <StudiesView 
                progress={progress}
                soundOn={soundOn}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "flashcards" && (
              <FlashcardsView 
                progress={progress}
                soundOn={soundOn}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "doubts" && (
              <DoubtsView 
                progress={progress}
                soundOn={soundOn}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "essay" && (
              <EssayView 
                progress={progress}
                soundOn={soundOn}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "concursos" && (
              <ConcursosView 
                progress={progress}
                user={user}
                soundOn={soundOn}
                onUpdateTargetExam={handleUpdateTargetExam}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "taf" && (
              <TafView 
                progress={progress}
                soundOn={soundOn}
                onSaveProgress={saveUpdatedProgress}
              />
            )}

            {activeTab === "achievements" && (
              <AchievementsView 
                progress={progress}
                soundOn={soundOn}
              />
            )}

          </main>

        </div>

      </div>

    </div>
  );
}
