import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, BookOpenText, GraduationCap, Home as HomeIcon, Layers3, LibraryBig, Menu, Sparkles, Trophy, X } from "lucide-react";
import { useLearning } from "./hooks/useLearning";
import { dayKey } from "./lib/engine";
import HomePage from "./components/Home";
import PracticeLab, { type PracticeTab } from "./components/PracticeLab";
import Vocabulary from "./components/Vocabulary";
import Exams from "./components/Exams";
import Progress from "./components/Progress";
import Sources from "./components/Sources";
import { Button } from "./components/UI";
import { cn } from "./utils/cn";

type View = "home" | "practice" | "vocabulary" | "exams" | "progress" | "sources";
type Route = { view: View; tab: PracticeTab };

const validTabs: PracticeTab[] = ["wordform", "rewrite", "mcq", "cloze"];

function readRoute(): Route {
  const parts = window.location.hash.replace(/^#\/?/, "").split("/");
  const view = ["home", "practice", "vocabulary", "exams", "progress", "sources"].includes(parts[0]) ? parts[0] as View : "home";
  const tab = validTabs.includes(parts[1] as PracticeTab) ? parts[1] as PracticeTab : "wordform";
  return { view, tab };
}

const navItems: { id: View; label: string; icon: typeof HomeIcon }[] = [
  { id: "home", label: "Trang chủ", icon: HomeIcon },
  { id: "practice", label: "Luyện tập", icon: GraduationCap },
  { id: "vocabulary", label: "Từ vựng", icon: Layers3 },
  { id: "exams", label: "Kho đề", icon: Trophy },
  { id: "sources", label: "Tài liệu", icon: LibraryBig },
  { id: "progress", label: "Tiến độ", icon: BarChart3 },
];

export default function App() {
  const learning = useLearning();
  const [route, setRoute] = useState<Route>(readRoute);
  const [focusWrong, setFocusWrong] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const today = learning.state.attempts.filter((attempt) => dayKey(attempt.at) === dayKey(Date.now())).length;

  useEffect(() => {
    const onHistory = () => { setRoute(readRoute()); setMenuOpen(false); window.scrollTo({ top: 0 }); };
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  const go = (view: View, tab: PracticeTab = route.tab) => {
    const next = { view, tab };
    setRoute(next);
    setMenuOpen(false);
    const hash = view === "practice" ? `#/practice/${tab}` : `#/${view}`;
    if (window.location.hash !== hash) window.history.pushState(next, "", hash);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goPractice = (tab: PracticeTab) => { setFocusWrong(false); go("practice", tab); };
  const reviewWrong = (tab: PracticeTab) => { setFocusWrong(true); go("practice", tab); };

  return (
    <div className="min-h-screen bg-[#f7f6f1] text-[#202233]">
      <header className="sticky top-0 z-50 border-b border-black/[.07] bg-[#f7f6f1]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1540px] items-center gap-4 px-4 sm:px-7 lg:px-10">
          <button onClick={() => go("home")} className="group flex shrink-0 items-center gap-2.5" aria-label="Chuyên Anh Studio — Trang chủ">
            <span className="relative grid h-10 w-10 place-items-center rounded-[14px] bg-[#171a2c] text-[#dfff68] shadow-sm transition-transform group-hover:-rotate-3"><BookOpenText size={21} /><span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#f7f6f1] bg-indigo-500" /></span>
            <span className="hidden sm:block"><span className="block font-display text-[21px] font-bold leading-none tracking-[-.03em]">Chuyên Anh</span><span className="mt-1 block text-[8px] font-bold uppercase tracking-[.24em] text-[#858693]">STUDY STUDIO</span></span>
          </button>

          <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Điều hướng chính">
            {navItems.map((item) => <button key={item.id} onClick={() => item.id === "practice" ? goPractice(route.tab) : go(item.id)} className={cn("relative rounded-full px-3.5 py-2.5 text-xs font-semibold transition-colors xl:px-4", route.view === item.id ? "text-[#171a2c]" : "text-[#777986] hover:bg-black/[.04] hover:text-[#272938]")}>
              {item.label}{route.view === item.id && <motion.span layoutId="nav-dot" className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-indigo-600" />}
            </button>)}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <button onClick={() => go("progress")} className="hidden items-center gap-3 rounded-full border border-black/[.08] bg-white py-1.5 pl-3 pr-1.5 text-left sm:flex">
              <span><span className="block text-[8px] font-bold uppercase tracking-[.12em] text-[#94959e]">Hôm nay</span><span className="block font-mono text-[11px] font-bold">{today}/{learning.state.dailyGoal} câu</span></span><span className="grid h-8 w-8 place-items-center rounded-full bg-[#edffc0] text-[#4e601c]"><Sparkles size={15} /></span>
            </button>
            <Button variant="primary" className="hidden min-h-10 px-4 text-xs md:inline-flex" onClick={() => goPractice(route.tab)}>Luyện ngay</Button>
            <button onClick={() => setMenuOpen((previous) => !previous)} className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white lg:hidden" aria-label={menuOpen ? "Đóng menu" : "Mở menu"}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && <motion.nav initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-t border-black/[.06] bg-[#f7f6f1] lg:hidden"><div className="grid grid-cols-2 gap-2 p-4">{navItems.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => item.id === "practice" ? goPractice(route.tab) : go(item.id)} className={cn("flex items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold", route.view === item.id ? "border-indigo-300 bg-indigo-50 text-indigo-800" : "border-black/[.07] bg-white")}><Icon size={18} />{item.label}</button>; })}</div></motion.nav>}
        </AnimatePresence>
      </header>

      <main className="min-h-[calc(100vh-72px)] pb-20 md:pb-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={route.view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>
            {route.view === "home" && <HomePage learning={learning} onPractice={goPractice} onNavigate={(view) => go(view)} />}
            {route.view === "practice" && <PracticeLab activeTab={route.tab} onTabChange={(tab) => go("practice", tab)} learning={learning} focusWrong={focusWrong} onFocusWrong={setFocusWrong} />}
            {route.view === "vocabulary" && <Vocabulary learning={learning} />}
            {route.view === "exams" && <Exams learning={learning} />}
            {route.view === "progress" && <Progress learning={learning} onReview={reviewWrong} />}
            {route.view === "sources" && <Sources onPractice={goPractice} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-black/[.08] bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden" aria-label="Điều hướng nhanh">
        {navItems.filter((item) => item.id !== "sources").map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => item.id === "practice" ? goPractice(route.tab) : go(item.id)} className={cn("flex min-h-[66px] flex-col items-center justify-center gap-1 text-[9px] font-semibold", route.view === item.id ? "text-indigo-700" : "text-[#858693]")}><Icon size={19} /><span>{item.label}</span></button>; })}
      </nav>
    </div>
  );
}
