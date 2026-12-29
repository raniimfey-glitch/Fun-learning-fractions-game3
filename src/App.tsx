/*
  التعلم الممتع — سميرة عبد الصّدوق — جميع الحقوق محفوظة © 2026
  إعداد وتأليف: سميرة عبد الصّدوق (رنيم فاي). استُعين بأدوات الذكاء الاصطناعي في البرمجة وتنظيم البيانات.
  Taallom Momtaa — © 2026 Samira Abdessadok (Raniim Fey). All rights reserved.
  Sole author and IP owner. AI tools were used as an aid in coding and data structuring.
*/

import { useEffect, useMemo, useState } from 'react';
import {
  Scale,
  Eye,
  Hash,
  Paintbrush,
  Trophy,
  Lock,
  Star,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { STAGES, STARS_STORAGE_KEY, shuffle, type Stage } from './data/questions';
import { FractionShape } from './components/FractionShape';
import { FractionText } from './components/FractionDisplay';
import { VisitorCounter } from './components/VisitorCounter';
import {
  cancelSpeech,
  loadSoundPref,
  playOk,
  playRetry,
  playWin,
  saveSoundPref,
  unlockAudio,
} from './utils/audio';

type Screen = 'map' | 'question' | 'summary';

function loadStars(): number[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STARS_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStars(stars: number[]): void {
  try {
    localStorage.setItem(STARS_STORAGE_KEY, JSON.stringify(stars));
  } catch {
    // Ignore storage errors
  }
}

function StageIcon({ icon, locked }: { icon: Stage['icon']; locked: boolean }) {
  if (locked) return <Lock className="w-6 h-6 text-ink-muted shrink-0" aria-hidden="true" />;
  const cls = 'w-6 h-6 text-brand shrink-0';
  switch (icon) {
    case 'scale':
      return <Scale className={cls} aria-hidden="true" />;
    case 'eye':
      return <Eye className={cls} aria-hidden="true" />;
    case 'hash':
      return <Hash className={cls} aria-hidden="true" />;
    case 'brush':
      return <Paintbrush className={cls} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={cls} aria-hidden="true" />;
  }
}

function StarRow({ count, size = 'sm' }: { count: number; size?: 'sm' | 'lg' }) {
  const iconCls = size === 'lg' ? 'w-10 h-10' : 'w-5 h-5';
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-600 shrink-0" aria-label={`${count} من 3 نجوم`}>
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          className={iconCls}
          fill={i < count ? 'currentColor' : 'none'}
          strokeWidth={2}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export default function App() {
  const [stars, setStars] = useState<number[]>(() => loadStars());
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundPref());
  const [screen, setScreen] = useState<Screen>('map');
  const [stageIdx, setStageIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [firstTry, setFirstTry] = useState(true);
  const [solved, setSolved] = useState(false);
  const [wrongOpts, setWrongOpts] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [shadedSet, setShadedSet] = useState<Set<number>>(() => new Set());
  const [earnedStars, setEarnedStars] = useState(0);

  // Unlock Web Audio on first user interaction (needed on mobile/Android)
  useEffect(() => {
    const onInteract = () => unlockAudio();
    document.addEventListener('pointerdown', onInteract, { once: false });
    document.addEventListener('keydown', onInteract, { once: false });
    return () => {
      document.removeEventListener('pointerdown', onInteract);
      document.removeEventListener('keydown', onInteract);
    };
  }, []);

  const stage = STAGES[stageIdx];
  const currentQ = stage.items[qIdx];

  // Shuffle options once per (stageIdx, qIdx) while preserving original index 0 as the correct answer
  const shuffledOptions = useMemo(() => {
    if (currentQ.type !== 'choice') return [];
    return shuffle(currentQ.options.map((text, origIndex) => ({ text, origIndex })));
  }, [stageIdx, qIdx, currentQ]);

  function resetQuestionState() {
    setFirstTry(true);
    setSolved(false);
    setWrongOpts([]);
    setFeedback(null);
    setShadedSet(new Set());
  }

  function startStage(i: number) {
    setStageIdx(i);
    setQIdx(0);
    setScore(0);
    resetQuestionState();
    setScreen('question');
  }

  function goToMap() {
    resetQuestionState();
    setScreen('map');
  }

  function toggleSound() {
    setSoundOn((prev) => {
      const next = !prev;
      saveSoundPref(next);
      if (!next) cancelSpeech();
      return next;
    });
  }

  function handleRight() {
    setSolved(true);
    playOk(soundOn);
    if (firstTry) {
      setScore((s) => s + 1);
    }
    setFeedback({ kind: 'ok', text: currentQ.ok });
  }

  function handleWrong() {
    setFirstTry(false);
    playRetry(soundOn);
    setFeedback({ kind: 'err', text: `حاوِلْ مَرَّةً أُخْرى. ${currentQ.hint}` });
  }

  function handleChoiceClick(origIndex: number) {
    if (solved || wrongOpts.includes(origIndex)) return;
    if (origIndex === 0) {
      handleRight();
    } else {
      setWrongOpts((prev) => [...prev, origIndex]);
      handleWrong();
    }
  }

  function handleToggleSegment(i: number) {
    if (solved) return;
    setShadedSet((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    setFeedback(null);
  }

  function handleCheckShade() {
    if (currentQ.type !== 'shade' || solved) return;
    if (shadedSet.size === currentQ.target) {
      handleRight();
    } else {
      handleWrong();
    }
  }

  function handleNext() {
    if (qIdx < stage.items.length - 1) {
      setQIdx((i) => i + 1);
      resetQuestionState();
    } else {
      const total = stage.items.length;
      const got = score === total ? 3 : score >= total - 2 ? 2 : 1;
      setEarnedStars(got);
      setStars((prev) => {
        const next = prev.slice();
        next[stageIdx] = Math.max(next[stageIdx] || 0, got);
        saveStars(next);
        return next;
      });
      playWin(soundOn);
      setScreen('summary');
    }
  }

  const progressPct = Math.round((qIdx / stage.items.length) * 100);
  const hasNextStage = stageIdx < STAGES.length - 1;

  return (
    <div className="min-h-screen bg-canvas text-ink px-4 py-5 md:py-8">
      <div className="w-full max-w-[820px] mx-auto">
        {/* Clean Brand Header */}
        <header className="bg-gradient-to-l from-brand-dark to-brand text-white rounded-2xl px-6 py-5 mb-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl md:text-2xl font-bold leading-snug">
              التَّعَلُّمُ الْمُمْتِعُ — مَعْمَلُ الْكُسورِ
            </h1>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-blue-100 whitespace-nowrap">
                5 مَراحِلَ
              </span>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 border border-white/35 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {soundOn ? (
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{soundOn ? 'الصَّوْتُ' : 'صامِتٌ'}</span>
              </button>
            </div>
          </div>
          <p className="mt-2 text-sm text-blue-100">
            إعداد وتأليف: سميرة عبد الصّدوق (رنيم فاي) · مكتبة التطبيقات التعليمية التفاعلية
          </p>
        </header>

        {/* Main Card */}
        <main className="bg-surface border border-line rounded-2xl p-5 md:p-6 shadow-sm">
          {screen === 'map' && (
            <section className="space-y-4">
              <h2 className="text-lg md:text-xl font-bold text-ink">اخْتَرِ الْمَرْحَلَةَ</h2>
              <div className="grid gap-3">
                {STAGES.map((st, i) => {
                  const locked = i > 0 && !stars[i - 1];
                  const earned = stars[i] || 0;
                  return (
                    <button
                      key={st.name}
                      type="button"
                      disabled={locked}
                      onClick={() => startStage(i)}
                      className="flex items-center gap-3.5 w-full px-4 py-4 rounded-xl border-2 border-line bg-surface-subtle text-start font-bold text-ink transition-colors hover:border-brand hover:bg-brand-soft disabled:opacity-55 disabled:hover:border-line disabled:hover:bg-surface-subtle disabled:cursor-not-allowed cursor-pointer"
                    >
                      <StageIcon icon={st.icon} locked={locked} />
                      <span className="text-base md:text-lg flex-1">
                        {i + 1}. {st.name}
                      </span>
                      <StarRow count={earned} />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {screen === 'question' && (
            <section className="space-y-4">
              {/* HUD */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm md:text-base font-bold text-ink-muted tabular-nums">
                <span>{stage.name}</span>
                <span>
                  السُّؤالُ {qIdx + 1} مِنْ {stage.items.length}
                </span>
                <span>النِّقاطُ: {score}</span>
              </div>

              {/* Progress Bar */}
              <div
                className="h-2.5 bg-slate-200 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="تقدّم المرحلة"
              >
                <div
                  className="h-full bg-accent rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Question Title */}
              <h2 className="text-lg md:text-2xl font-bold text-ink leading-relaxed pt-1">
                <FractionText text={currentQ.q} />
              </h2>

              {/* Shape Visual */}
              {currentQ.shape && (
                <FractionShape
                  shape={currentQ.shape}
                  interactive={currentQ.type === 'shade'}
                  shadedSet={shadedSet}
                  onToggle={handleToggleSegment}
                />
              )}

              {/* Choice Options */}
              {currentQ.type === 'choice' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  {shuffledOptions.map((opt) => {
                    const isRightChosen = solved && opt.origIndex === 0;
                    const isWrongChosen = wrongOpts.includes(opt.origIndex);
                    let cls =
                      'bg-surface-subtle border-line text-ink hover:border-brand hover:bg-brand-soft hover:-translate-y-0.5';
                    if (isRightChosen) {
                      cls = 'bg-ok-soft border-ok text-ok';
                    } else if (isWrongChosen) {
                      cls = 'bg-err-soft border-err text-err';
                    }
                    return (
                      <button
                        key={`${stageIdx}-${qIdx}-${opt.origIndex}`}
                        type="button"
                        disabled={solved || isWrongChosen}
                        onClick={() => handleChoiceClick(opt.origIndex)}
                        className={`min-h-[64px] rounded-xl border-2 px-3 py-3 text-base md:text-lg font-bold transition-all duration-150 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:transform-none ${cls}`}
                      >
                        <FractionText text={opt.text} />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Feedback */}
              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3.5 text-sm md:text-base font-semibold leading-relaxed ${
                    feedback.kind === 'ok'
                      ? 'bg-ok-soft border-ok-line text-ok'
                      : 'bg-err-soft border-err-line text-err'
                  }`}
                >
                  {feedback.kind === 'ok' ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>
                    <FractionText text={feedback.text} />
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {currentQ.type === 'shade' && (
                  <button
                    type="button"
                    disabled={solved}
                    onClick={handleCheckShade}
                    className="px-5 py-2.5 rounded-xl bg-brand text-white font-bold hover:bg-brand-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    تَحَقَّقْ
                  </button>
                )}
                <button
                  type="button"
                  disabled={!solved}
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-brand text-white font-bold hover:bg-brand-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {qIdx === stage.items.length - 1 ? 'عَرْضُ النَّتيجَةِ' : 'السُّؤالُ التّالي'}
                </button>
                <button
                  type="button"
                  onClick={goToMap}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 text-ink font-bold hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  الْمَراحِلُ
                </button>
              </div>
            </section>
          )}

          {screen === 'summary' && (
            <section className="text-center py-5 space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-brand-dark">
                {earnedStars === 3 ? 'مُمْتازٌ!' : earnedStars === 2 ? 'أَحْسَنْتَ!' : 'واصِلِ التَّدَرُّبَ!'}
              </h2>
              <div className="flex justify-center py-1">
                <StarRow count={earnedStars} size="lg" />
              </div>
              <p className="text-lg md:text-xl font-bold text-ink tabular-nums">
                أَجَبْتَ مِنَ الْمُحاوَلَةِ الْأولى عَنْ:{' '}
                <bdi className="font-mono">
                  {score} / {stage.items.length}
                </bdi>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                {hasNextStage && (
                  <button
                    type="button"
                    onClick={() => startStage(stageIdx + 1)}
                    className="px-6 py-2.5 rounded-xl bg-brand text-white font-bold hover:bg-brand-dark transition-colors cursor-pointer"
                  >
                    الْمَرْحَلَةُ التّالِيَةُ
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startStage(stageIdx)}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 text-ink font-bold hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  أَعِدِ الْمَرْحَلَةَ
                </button>
                <button
                  type="button"
                  onClick={goToMap}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 text-ink font-bold hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  الْمَراحِلُ
                </button>
              </div>
            </section>
          )}
        </main>

        {/* Quiet Copyright Footer & Visitor Counter */}
        <footer className="text-center text-xs md:text-sm text-ink-muted mt-5 space-y-1">
          <p>التعلم الممتع — سميرة عبد الصّدوق — جميع الحقوق محفوظة © 2026</p>
          <VisitorCounter />
        </footer>
      </div>
    </div>
  );
}
