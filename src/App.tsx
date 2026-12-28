import { useEffect, useState } from 'react';
import { Monitor, Volume2, VolumeX, Image as ImageIcon } from 'lucide-react';
import { QuizView } from './components/QuizView';
import { LabView } from './components/LabView';
import { CompareView } from './components/CompareView';
import { GuideView } from './components/GuideView';
import { ShareCardModal } from './components/ShareCardModal';
import type { QuizStage } from './data/questions';
import { playTapSound } from './utils/sound';

type AppTab = 'quiz' | 'lab' | 'compare' | 'guide';

interface StageProgress {
  bestScore: number;
  total: number;
  completed: boolean;
}

const STORAGE_PROGRESS_KEY = 'fun-learning-fractions-progress-v1';
const STORAGE_PREFS_KEY = 'fun-learning-fractions-prefs-v1';

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'quiz', label: 'التحدّي' },
  { id: 'lab', label: 'المعمل الحر' },
  { id: 'compare', label: 'مقارنة الكسور' },
  { id: 'guide', label: 'الدليل البصري' },
];

function loadProgress(): Record<string, StageProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StageProgress>) : {};
  } catch {
    return {};
  }
}

function loadPrefs(): { sound: boolean; whiteboard: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return { sound: true, whiteboard: false };
    const parsed = JSON.parse(raw) as { sound?: boolean; whiteboard?: boolean };
    return {
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : true,
      whiteboard: typeof parsed.whiteboard === 'boolean' ? parsed.whiteboard : false,
    };
  } catch {
    return { sound: true, whiteboard: false };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('quiz');
  const [progress, setProgress] = useState<Record<string, StageProgress>>(() => loadProgress());
  const [prefs, setPrefs] = useState<{ sound: boolean; whiteboard: boolean }>(() => loadPrefs());
  const [showShareCard, setShowShareCard] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  function handleRecordStageResult(stageId: QuizStage['id'], score: number, total: number) {
    setProgress((prev) => {
      const existing = prev[stageId];
      const bestScore = existing ? Math.max(existing.bestScore, score) : score;
      return {
        ...prev,
        [stageId]: { bestScore, total, completed: true },
      };
    });
  }

  function handleSwitchTab(tab: AppTab) {
    playTapSound(prefs.sound);
    setActiveTab(tab);
  }

  function toggleWhiteboard() {
    playTapSound(prefs.sound);
    setPrefs((p) => ({ ...p, whiteboard: !p.whiteboard }));
  }

  function toggleSound() {
    setPrefs((p) => {
      const next = !p.sound;
      if (next) playTapSound(true);
      return { ...p, sound: next };
    });
  }

  return (
    <div className={`min-h-screen flex flex-col bg-canvas text-ink ${prefs.whiteboard ? 'whiteboard-mode' : ''}`}>
      {/* Clean 3-Zone Top Bar Contract */}
      <header className="bg-surface border-b border-line sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchTab('quiz')}
            className="font-display text-lg md:text-xl font-bold text-brand-dark whitespace-nowrap shrink-0 cursor-pointer"
          >
            التّعلّم الممتع
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="التنقّل الرئيسي">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  className={`relative py-5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-brand-dark'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-brand rounded-t-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={toggleWhiteboard}
              aria-pressed={prefs.whiteboard}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                prefs.whiteboard
                  ? 'bg-brand-dark text-white'
                  : 'bg-brand text-white hover:bg-brand-dark'
              }`}
            >
              <Monitor className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{prefs.whiteboard ? 'إيقاف السبورة' : 'وضع السبورة'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 w-full mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6 ${prefs.whiteboard ? 'max-w-7xl' : 'max-w-6xl'}`}>
        {/* Mobile navigation bar inside page flow (keeps sticky header compact <=15%) */}
        <nav className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto" aria-label="أقسام التطبيق">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`flex-1 px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'bg-surface text-brand-dark shadow-sm' : 'text-ink-muted'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Quiet Editorial Title Row with Author Credit (unboxed metadata) */}
        <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 pb-2">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-ink tracking-tight">
              معمل الكسور التفاعلي
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              إعداد وتأليف: سميرة عبد الصدوق (رنيم فاي)
              <span className="mx-2" aria-hidden="true">·</span>
              مكتبة التطبيقات التعليمية التفاعلية
            </p>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={prefs.sound}
            className="inline-flex items-center gap-2 self-start md:self-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-ink-muted hover:text-ink border border-line bg-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {prefs.sound ? (
              <Volume2 className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{prefs.sound ? 'المؤثرات الصوتية: مفعّلة' : 'المؤثرات الصوتية: صامتة'}</span>
          </button>
        </section>

        {/* Active Workspace */}
        {activeTab === 'quiz' && (
          <QuizView
            soundEnabled={prefs.sound}
            progress={progress}
            onRecordStageResult={handleRecordStageResult}
            onGoToLab={() => handleSwitchTab('lab')}
          />
        )}
        {activeTab === 'lab' && <LabView soundEnabled={prefs.sound} />}
        {activeTab === 'compare' && <CompareView soundEnabled={prefs.sound} />}
        {activeTab === 'guide' && (
          <GuideView
            onStartQuiz={() => handleSwitchTab('quiz')}
            onOpenLab={() => handleSwitchTab('lab')}
          />
        )}
      </main>

      {/* Quiet Attribution Footer */}
      <footer className="border-t border-line bg-surface/60 mt-10">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center text-xs md:text-sm text-ink-muted">
          <p>
            © التّعلّم الممتع — سميرة عبد الصدوق (Raneem Fi / Raniim Fey)
            <span className="mx-2" aria-hidden="true">·</span>
            يعمل على الهاتف والحاسوب والسبورة التفاعلية
          </p>
          <button
            type="button"
            onClick={() => setShowShareCard(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-dark hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>بطاقة المشاركة (Open Graph)</span>
          </button>
        </div>
      </footer>

      <ShareCardModal open={showShareCard} onClose={() => setShowShareCard(false)} />
    </div>
  );
}
