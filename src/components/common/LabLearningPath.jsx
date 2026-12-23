import React, { useState } from 'react';
import { ArrowRight, BookOpen, Clock3, Play, Sparkles } from 'lucide-react';

/** A compact, concrete first-session route that gives each lab a clear starting point. */
export const LabLearningPath = ({
  eyebrow = 'A good place to start',
  title,
  description,
  outcome,
  duration = '10 min',
  steps,
  actionLabel = 'Start the lesson',
  onStart,
  onRead,
  challenge,
  learningPathId
}) => {
  const [answer, setAnswer] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [completed, setCompleted] = useState(() => {
    try { return Boolean(learningPathId && JSON.parse(localStorage.getItem('signalschool-learning-progress-v1') || '{}')[learningPathId]); }
    catch { return false; }
  });
  const questions = challenge?.questions || (challenge ? [challenge] : []);
  const currentQuestion = questions[questionIndex];
  const isCorrect = answer === currentQuestion?.correct;

  const chooseAnswer = (index) => {
    setAnswer(index);
    if (index !== currentQuestion?.correct || !learningPathId || questionIndex !== questions.length - 1) return;
    setCompleted(true);
    try {
      const progress = JSON.parse(localStorage.getItem('signalschool-learning-progress-v1') || '{}');
      localStorage.setItem('signalschool-learning-progress-v1', JSON.stringify({ ...progress, [learningPathId]: true }));
    } catch { /* The check still works when local storage is unavailable. */ }
  };

  const advanceQuestion = () => {
    if (!isCorrect || questionIndex >= questions.length - 1) return;
    setQuestionIndex(index => index + 1);
    setAnswer(null);
  };

  return (
  <section className="mx-auto max-w-[1440px] 2xl:max-w-[1560px] px-5 py-7 sm:px-8 sm:py-9" aria-label="Suggested learning path">
    <div className="relative overflow-hidden rounded-3xl border border-[#203247]/10 bg-[#203247] text-[#f6f3eb] shadow-lg shadow-[#203247]/10">
      <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-1 -top-11 h-44 w-44 rounded-full border border-white/10" />
      <div className="relative grid gap-7 p-6 sm:p-8 lg:grid-cols-[.88fr_1.12fr] lg:gap-12 lg:p-10">
        <div className="flex flex-col items-start">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#347f7a]/25 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#9fe0ce]">
            <Sparkles size={13} /> {eyebrow}
          </span>
          {completed && <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9fe0ce]"><BookOpen size={13} /> First check complete · saved on this device</span>}
          <h2 className="mt-4 max-w-xl font-display text-3xl font-bold leading-tight tracking-[-.04em] sm:text-4xl">{title}</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-[#d0d9df]">{description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#c0cbd4]">
            <span className="inline-flex items-center gap-1.5"><Clock3 size={14} className="text-[#9fe0ce]" /> {duration}</span>
            {outcome && <span className="inline-flex items-center gap-1.5"><BookOpen size={14} className="text-[#9fe0ce]" /> {outcome}</span>}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={onStart} className="inline-flex items-center gap-2 rounded-full bg-[#9fe0ce] px-5 py-3 text-sm font-bold text-[#203247] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <Play size={14} fill="currentColor" /> {completed ? 'Review this lesson' : actionLabel} <ArrowRight size={15} />
            </button>
            {onRead && <button type="button" onClick={onRead} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Preview the idea</button>}
          </div>
        </div>
        <div className="flex flex-col justify-center gap-3">
          <ol className="grid gap-2 sm:grid-cols-3 lg:gap-3">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-white/10 bg-white/[.06] p-4 sm:min-h-[132px]">
                <span className="font-mono text-[10px] font-bold tracking-[.12em] text-[#9fe0ce]">STEP 0{index + 1}</span>
                <h3 className="mt-2 text-sm font-bold text-white">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#c0cbd4]">{step.detail}</p>
              </li>
            ))}
          </ol>
          {challenge && (
            <div className="rounded-2xl border border-[#9fe0ce]/20 bg-[#9fe0ce]/[.08] p-4" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[.14em] text-[#9fe0ce]">Quick check · {questionIndex + 1} of {questions.length}</span>
                  <p className="mt-1 text-sm font-semibold text-white">{currentQuestion?.prompt}</p>
                </div>
                {isCorrect && <span className="rounded-full bg-[#9fe0ce] px-2.5 py-1 text-[10px] font-bold text-[#203247]">You got it</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {currentQuestion?.choices.map((choice, index) => {
                  const selected = answer === index;
                  const right = currentQuestion.correct === index;
                  return (
                    <button key={`${questionIndex}-${choice}`} type="button" onClick={() => chooseAnswer(index)} aria-pressed={selected}
                      disabled={isCorrect}
                      className={`rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${selected && right ? 'border-[#9fe0ce] bg-[#9fe0ce] text-[#203247]' : selected ? 'border-[#f5a992] bg-[#f5a992]/15 text-[#ffe0d6]' : 'border-white/15 bg-white/[.06] text-[#e4ebed] hover:bg-white/[.12]'}`}>
                      {choice}
                    </button>
                  );
                })}
              </div>
              {answer !== null && <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className={`text-xs leading-5 ${isCorrect ? 'text-[#9fe0ce]' : 'text-[#f5c0b0]'}`}>{isCorrect ? currentQuestion.feedback : 'Not quite. Try again, or use the lesson steps above to reason it through.'}</p>
                {isCorrect && questionIndex < questions.length - 1 && <button type="button" onClick={advanceQuestion} className="inline-flex items-center gap-1.5 rounded-full bg-[#9fe0ce] px-3 py-2 text-[10px] font-bold text-[#203247] hover:bg-white">Next question <ArrowRight size={12} /></button>}
                {isCorrect && questionIndex === questions.length - 1 && <span className="text-[10px] font-bold text-[#9fe0ce]">Set complete</span>}
              </div>}
            </div>
          )}
        </div>
      </div>
    </div>
  </section>
  );
};
