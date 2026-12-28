import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowLeft,
  Lightbulb,
  Trophy,
  Compass,
  Check,
  Eraser,
} from 'lucide-react';
import { QUIZ_STAGES, type QuizQuestion, type QuizStage } from '../data/questions';
import { FractionShape, FractionNumberLine } from './FractionShape';
import { InlineFractionText, OptionLabel, StackedFraction } from './FractionDisplay';
import { playCompleteSound, playErrorSound, playSuccessSound, playTapSound } from '../utils/sound';

interface StageProgress {
  bestScore: number;
  total: number;
  completed: boolean;
}

interface QuizViewProps {
  soundEnabled: boolean;
  progress: Record<string, StageProgress>;
  onRecordStageResult: (stageId: QuizStage['id'], score: number, total: number) => void;
  onGoToLab: () => void;
}

interface QuestionOutcome {
  question: QuizQuestion;
  firstTryCorrect: boolean;
}

export function QuizView({ soundEnabled, progress, onRecordStageResult, onGoToLab }: QuizViewProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [outcomes, setOutcomes] = useState<QuestionOutcome[]>([]);
  const [selectedWrong, setSelectedWrong] = useState<string[]>([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hasFailedThisQ, setHasFailedThisQ] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [feedbackKind, setFeedbackKind] = useState<'ok' | 'err' | null>(null);
  const [finished, setFinished] = useState(false);

  // Interactive click-to-shade builder state
  const [builtShaded, setBuiltShaded] = useState<number[]>([]);

  const stage = QUIZ_STAGES[stageIndex];
  const question = stage.questions[qIndex];
  const progressPct = finished ? 100 : Math.round((qIndex / stage.questions.length) * 100);

  function resetQuestionState() {
    setSelectedWrong([]);
    setIsCorrect(false);
    setHasFailedThisQ(false);
    setShowHint(false);
    setFeedbackMsg(null);
    setFeedbackKind(null);
    setBuiltShaded([]);
  }

  function handleSelectStage(newIdx: number) {
    playTapSound(soundEnabled);
    setStageIndex(newIdx);
    setQIndex(0);
    setScore(0);
    setOutcomes([]);
    setFinished(false);
    resetQuestionState();
  }

  function handleChoice(option: string) {
    if (isCorrect || selectedWrong.includes(option)) return;
    if (option === question.answer) {
      playSuccessSound(soundEnabled);
      const firstTry = !hasFailedThisQ;
      setIsCorrect(true);
      setFeedbackKind('ok');
      setFeedbackMsg(question.explainOk);
      if (firstTry) {
        setScore((s) => s + 1);
      }
      setOutcomes((prev) => {
        const exists = prev.some((o) => o.question.id === question.id);
        return exists ? prev : [...prev, { question, firstTryCorrect: firstTry }];
      });
    } else {
      playErrorSound(soundEnabled);
      setHasFailedThisQ(true);
      setSelectedWrong((prev) => [...prev, option]);
      setFeedbackKind('err');
      setFeedbackMsg(question.explainErr);
    }
  }

  function handleToggleBuiltPart(partIdx: number) {
    if (isCorrect) return;
    playTapSound(soundEnabled);
    setBuiltShaded((prev) =>
      prev.includes(partIdx) ? prev.filter((i) => i !== partIdx) : [...prev, partIdx]
    );
    if (feedbackKind === 'err') {
      setFeedbackKind(null);
      setFeedbackMsg(null);
    }
  }

  function handleCheckBuild() {
    if (isCorrect || question.targetShaded === undefined) return;
    if (builtShaded.length === question.targetShaded) {
      playSuccessSound(soundEnabled);
      const firstTry = !hasFailedThisQ;
      setIsCorrect(true);
      setFeedbackKind('ok');
      setFeedbackMsg(question.explainOk);
      if (firstTry) setScore((s) => s + 1);
      setOutcomes((prev) => {
        const exists = prev.some((o) => o.question.id === question.id);
        return exists ? prev : [...prev, { question, firstTryCorrect: firstTry }];
      });
    } else {
      playErrorSound(soundEnabled);
      setHasFailedThisQ(true);
      setFeedbackKind('err');
      setFeedbackMsg(question.explainErr);
    }
  }

  function handleRetryQuestion() {
    playTapSound(soundEnabled);
    setSelectedWrong([]);
    setFeedbackKind(null);
    setFeedbackMsg(null);
    if (question.mode === 'build') {
      setBuiltShaded([]);
    }
  }

  function handleNext() {
    playTapSound(soundEnabled);
    if (qIndex < stage.questions.length - 1) {
      setQIndex((i) => i + 1);
      resetQuestionState();
    } else {
      playCompleteSound(soundEnabled);
      onRecordStageResult(stage.id, score, stage.questions.length);
      setFinished(true);
    }
  }

  function handleRestartStage() {
    playTapSound(soundEnabled);
    setQIndex(0);
    setScore(0);
    setOutcomes([]);
    setFinished(false);
    resetQuestionState();
  }

  const stageBest = progress[stage.id];

  return (
    <div className="space-y-6 animate-panel">
      {/* Stage selector toolbar (interactive segmented control, zero pill metadata) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-line pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl" role="tablist" aria-label="اختيار المرحلة">
          {QUIZ_STAGES.map((st, idx) => {
            const active = idx === stageIndex;
            const stProg = progress[st.id];
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectStage(idx)}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface text-brand-dark shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span>{st.title}</span>
                {stProg?.completed && (
                  <Check className="w-4 h-4 text-ok shrink-0" aria-label="مكتملة" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-sm text-ink-muted tabular-nums">
          <span>{stage.subtitle}</span>
          {stageBest && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-ink">
                أفضل نتيجة: {stageBest.bestScore}/{stageBest.total}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Summary View */}
      {finished ? (
        <section className="bg-surface border border-line rounded-2xl p-6 md:p-10 shadow-sm space-y-8 animate-panel">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-soft text-brand mx-auto">
              <Trophy className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 className="text-3xl font-bold text-brand-dark">أحسنتِ! انتهت الجولة</h2>
            <p className="text-ink-muted text-base">
              {stage.title} · دقّة المحاولة الأولى
            </p>
            <div className="py-4 flex items-baseline justify-center gap-4 tabular-nums">
              <span className="text-5xl font-bold font-mono text-ink">
                {score} / {stage.questions.length}
              </span>
              <span className="text-2xl font-semibold text-brand">
                ({Math.round((score / stage.questions.length) * 100)}%)
              </span>
            </div>
            <p className="text-ink-muted max-w-xl mx-auto">
              {score === stage.questions.length
                ? 'نتيجة كاملة ومتميّزة! أتقنت جميع مفاهيم هذه المرحلة من المحاولة الأولى.'
                : 'يمكنكِ إعادة اللعب لتثبيت الفهم أو الانتقال إلى المرحلة التالية أو عرض النشاط على السبورة التفاعلية.'}
            </p>
          </div>

          {/* Question review ledger */}
          <div className="max-w-2xl mx-auto border-t border-line pt-6">
            <h3 className="text-base font-bold text-ink mb-4">ملخّص الأسئلة</h3>
            <ul className="divide-y divide-line">
              {outcomes.map((item, idx) => (
                <li key={item.question.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {item.firstTryCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-ok shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="w-5 h-5 text-compare shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className="text-sm md:text-base text-ink leading-relaxed">
                      <span className="font-mono font-semibold text-ink-muted ml-2">{idx + 1}.</span>
                      <InlineFractionText text={item.question.title} />
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 mt-1 ${
                      item.firstTryCorrect ? 'text-ok' : 'text-amber-700'
                    }`}
                  >
                    {item.firstTryCorrect ? 'من أول محاولة' : 'بعد إعادة المحاولة'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestartStage}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-subtle border border-line font-semibold text-ink hover:border-brand hover:bg-brand-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              إعادة الجولة
            </button>
            {stageIndex < QUIZ_STAGES.length - 1 ? (
              <button
                type="button"
                onClick={() => handleSelectStage(stageIndex + 1)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                المرحلة التالية
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToLab}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                استكشاف المعمل الحر
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          {/* Thin clean progress rail + unboxed HUD */}
          <div className="flex items-center justify-between gap-4 text-sm font-semibold text-ink-muted tabular-nums">
            <div className="flex items-center gap-2">
              <span className="text-ink">
                السؤال {qIndex + 1} من {stage.questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{question.mode === 'build' ? 'بناء باللمس' : 'اختيار من متعدّد'}</span>
            </div>
            <div>
              النقاط: <span className="text-brand-dark font-mono font-bold">{score}</span>
            </div>
          </div>

          <div
            className="h-2.5 bg-slate-200 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="تقدّم الجولة"
          >
            <div
              className="h-full bg-brand rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Two-Zone Sandbox Layout: Large visual stage + question & answer deck */}
          <div className="bg-surface border border-line rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Visual Stage Zone (Right side in RTL = primary focal anchor, ~58% width) */}
            <div className="lg:col-span-7 bg-surface-subtle p-6 md:p-10 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-l border-line min-h-[280px] lg:min-h-[380px] gap-6">
              {question.comparePair ? (
                <div className="w-full max-w-[560px] space-y-6">
                  {question.comparePair.map((pair, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between text-sm font-semibold">
                        <span className={idx === 0 ? 'text-brand-dark' : 'text-amber-700'}>
                          {idx === 0 ? 'الشريط الأول' : 'الشريط الثاني'}
                        </span>
                        <span dir="ltr" className="font-mono font-bold text-ink tabular-nums">
                          {isCorrect || question.id !== 'e1' ? `${pair.num} / ${pair.den}` : `? / ${pair.den}`}
                        </span>
                      </div>
                      <FractionShape
                        shape={pair.shape}
                        parts={pair.den}
                        shadedCount={pair.num}
                        tone={idx === 0 ? 'brand' : 'compare'}
                        showNumbers={isCorrect}
                        compact
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <FractionShape
                    shape={question.shape}
                    parts={question.parts}
                    shadedCount={question.mode === 'build' ? undefined : question.shaded}
                    shadedIndices={question.mode === 'build' ? builtShaded : undefined}
                    gridCols={question.gridCols}
                    interactive={question.mode === 'build' && !isCorrect}
                    onTogglePart={handleToggleBuiltPart}
                    showNumbers={isCorrect}
                    tone={isCorrect && question.equal ? 'ok' : 'brand'}
                    ariaLabel={question.title}
                  />

                  {question.showNumberLine && (
                    <div className="w-full flex justify-center pt-2">
                      <FractionNumberLine
                        num={question.mode === 'build' ? builtShaded.length : question.shaded}
                        den={question.parts}
                        tone={isCorrect ? 'ok' : 'brand'}
                      />
                    </div>
                  )}

                  {question.mode === 'build' && !isCorrect && (
                    <div className="flex items-center gap-4 text-sm text-ink-muted">
                      <span>
                        الأجزاء المظلّلة الآن:{' '}
                        <strong className="font-mono text-brand-dark tabular-nums">
                          {builtShaded.length} / {question.parts}
                        </strong>
                      </span>
                      {builtShaded.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            playTapSound(soundEnabled);
                            setBuiltShaded([]);
                          }}
                          className="inline-flex items-center gap-1 text-ink-muted hover:text-err font-medium cursor-pointer"
                        >
                          <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                          مسح الكل
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Control & Answer Deck Zone (~42% width) */}
            <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl md:text-2xl font-bold text-ink leading-snug">
                    <InlineFractionText text={question.title} />
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound(soundEnabled);
                      setShowHint((h) => !h);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      showHint
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-surface border-line text-ink-muted hover:text-ink hover:border-line-strong'
                    }`}
                    aria-expanded={showHint}
                  >
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                    تلميح
                  </button>
                </div>

                {showHint && (
                  <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed">
                    <span className="font-bold ml-1">تلميح:</span>
                    <InlineFractionText text={question.hint} />
                  </p>
                )}

                {question.mode === 'choice' && question.options ? (
                  <div className="grid grid-cols-2 gap-3" role="group" aria-label="خيارات الإجابة">
                    {question.options.map((opt) => {
                      const isRightOpt = isCorrect && opt === question.answer;
                      const isWrongOpt = selectedWrong.includes(opt);
                      let cls =
                        'bg-surface-subtle border-line text-ink hover:border-brand hover:bg-brand-soft';
                      if (isRightOpt) {
                        cls = 'bg-ok-soft border-ok text-ok';
                      } else if (isWrongOpt) {
                        cls = 'bg-err-soft border-err text-err opacity-80';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isCorrect || isWrongOpt}
                          onClick={() => handleChoice(opt)}
                          className={`relative min-h-[72px] rounded-xl border-2 px-3 py-3 font-bold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed ${cls}`}
                        >
                          <OptionLabel text={opt} size="md" />
                          {isRightOpt && (
                            <CheckCircle2 className="w-4 h-4 text-ok shrink-0" aria-label="صحيح" />
                          )}
                          {isWrongOpt && (
                            <XCircle className="w-4 h-4 text-err shrink-0" aria-label="غير صحيح" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-surface-subtle border border-line rounded-xl px-5 py-4">
                      <span className="text-sm font-semibold text-ink-muted">تظليلك الحالي</span>
                      <StackedFraction
                        num={builtShaded.length}
                        den={question.parts}
                        size="lg"
                        tone={isCorrect ? 'ok' : 'brand'}
                      />
                    </div>
                    <p className="text-sm text-ink-muted">
                      اضغطي على أجزاء الشكل لتلوينها أو إلغاء تلوينها، ثم اضغطي على زر التحقّق.
                    </p>
                    <button
                      type="button"
                      disabled={isCorrect}
                      onClick={handleCheckBuild}
                      className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-brand text-white font-bold hover:bg-brand-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      تحقّق من الإجابة
                    </button>
                  </div>
                )}

                {feedbackMsg && (
                  <div
                    role="status"
                    className={`rounded-xl border px-4 py-3.5 text-sm font-semibold flex items-start gap-2.5 leading-relaxed ${
                      feedbackKind === 'ok'
                        ? 'bg-ok-soft border-ok-line text-ok'
                        : 'bg-err-soft border-err-line text-err'
                    }`}
                  >
                    {feedbackKind === 'ok' ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>
                      <InlineFractionText text={feedbackMsg} />
                    </span>
                  </div>
                )}
              </div>

              {/* Action controls */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={handleRetryQuestion}
                  disabled={isCorrect || (selectedWrong.length === 0 && builtShaded.length === 0)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-ink font-semibold hover:bg-slate-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  إعادة المحاولة
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!isCorrect}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white font-semibold hover:bg-brand-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{qIndex === stage.questions.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'}</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
