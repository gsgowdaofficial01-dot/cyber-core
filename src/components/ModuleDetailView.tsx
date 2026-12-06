import React, {useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {LearningModule, QuizAttempt} from '../types/cybershield';
import {SafeImage} from './Navigation';

interface ModuleDetailViewProps {
  module: LearningModule;
  existingAttempt?: QuizAttempt;
  onBack: () => void;
  onMarkRead: (moduleId: string) => void;
  onSubmitQuiz: (attempt: QuizAttempt) => void;
  onNextModule?: () => void;
  onGoCertificate: () => void;
}

export const ModuleDetailView: React.FC<ModuleDetailViewProps> = ({
  module,
  existingAttempt,
  onBack,
  onMarkRead,
  onSubmitQuiz,
  onNextModule,
  onGoCertificate,
}) => {
  const [stage, setStage] = useState<'learn' | 'quiz' | 'review'>('learn');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    existingAttempt?.selectedAnswers || {},
  );
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | undefined>(existingAttempt);

  const allAnswered = module.questions.every((q) => typeof selectedAnswers[q.id] === 'number');

  const handleStartQuiz = () => {
    onMarkRead(module.id);
    setStage('quiz');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmitQuiz = () => {
    if (!allAnswered) return;
    let score = 0;
    module.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    const total = module.questions.length;
    const percentage = Math.round((score / total) * 100);
    const attempt: QuizAttempt = {
      moduleId: module.id,
      score,
      total,
      percentage,
      passed: percentage >= 75,
      selectedAnswers,
      attemptDate: new Date().toISOString(),
    };
    setLastAttempt(attempt);
    onSubmitQuiz(attempt);
    setStage('review');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setStage('quiz');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <section aria-label={module.title} className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top breadcrumb & stage switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Modules</span>
        </button>

        {/* Interactive Stage Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setStage('learn')}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              stage === 'learn' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Learn
          </button>
          <button
            type="button"
            onClick={handleStartQuiz}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              stage === 'quiz' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Test Quiz
          </button>
          <button
            type="button"
            disabled={!lastAttempt}
            onClick={() => lastAttempt && setStage('review')}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-40 ${
              stage === 'review' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Review
          </button>
        </div>
      </div>

      {/* Module Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
          <span>Module 0{module.order}</span>
          <span aria-hidden="true">·</span>
          <span>{module.category}</span>
          <span aria-hidden="true">·</span>
          <span>{module.audienceFocus}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{module.durationMinutes} min</span>
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold font-display text-slate-900">
          {module.title}
        </h1>
        <p className="mt-2 text-base text-slate-600 leading-relaxed max-w-3xl">{module.summary}</p>
      </div>

      {stage === 'learn' && (
        <div className="space-y-6">
          {module.coverImage && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <SafeImage
                src={module.coverImage}
                alt={module.title}
                fallbackLabel={module.title}
                className="w-full h-56 sm:h-72 object-cover"
              />
            </div>
          )}

          {/* Fictional Scam Example */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold font-display text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-700" />
                <span>Sample Scam Message to Inspect</span>
              </h2>
              <span className="text-xs font-medium text-slate-500">{module.fictionalScenario.channel}</span>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-2">
              <div className="text-xs font-mono text-slate-500">
                From: {module.fictionalScenario.sender}
              </div>
              <p className="text-base text-slate-900 font-medium leading-relaxed">
                {module.fictionalScenario.message}
              </p>
            </div>
            <p className="text-xs text-slate-500">{module.fictionalScenario.note}</p>
          </div>

          {/* Warning Signs & Safe Actions Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold font-display text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-700" />
                <span>Warning Signs</span>
              </h2>
              <ul className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                {module.warningSigns.map((sign, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-amber-700 mt-1 shrink-0 tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold font-display text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>Safe Preventive Actions</span>
              </h2>
              <ul className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                {module.safeActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-1 shrink-0" />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Trusted Source Reference */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500">
                Verified Reference · {module.sourceReference.agency}
              </div>
              <p className="text-sm text-slate-700">{module.sourceReference.guidance}</p>
            </div>
            <a
              href={module.sourceReference.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Official Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Primary Next Step CTA */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleStartQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 active:scale-[0.98] transition-all"
            >
              <span>Take Module Quiz ({module.questions.length} Questions)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {stage === 'quiz' && (
        <div className="space-y-6">
          {module.questions.map((q, qIndex) => {
            const chosen = selectedAnswers[q.id];
            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="text-xs font-medium text-slate-500 tabular-nums">
                  Question {qIndex + 1} of {module.questions.length}
                </div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                  {q.questionText}
                </h2>
                <div className="space-y-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full text-left min-h-[48px] px-4 py-3 rounded-xl border text-sm sm:text-base transition-colors flex items-start gap-3 ${
                          isSelected
                            ? 'bg-blue-50 border-blue-700 text-slate-900 font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center text-xs shrink-0 ${
                            isSelected
                              ? 'border-blue-700 bg-blue-700 text-white'
                              : 'border-slate-300 text-slate-500'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5">
            <div className="text-sm text-slate-600 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>Pass mark: 75% or higher to complete this module.</span>
            </div>
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmitQuiz}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Submit Quiz Answers
            </button>
          </div>
        </div>
      )}

      {stage === 'review' && lastAttempt && (
        <div className="space-y-6">
          {/* Result Summary Banner */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {lastAttempt.passed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span className="text-emerald-800">Module Passed</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-700" />
                    <span className="text-red-800">Needs Review (Below 75%)</span>
                  </>
                )}
              </div>
              <h2 className="text-2xl font-bold font-display text-slate-900 tabular-nums">
                Score: {lastAttempt.score} / {lastAttempt.total} ({lastAttempt.percentage}%)
              </h2>
              <p className="text-sm text-slate-600">
                {lastAttempt.passed
                  ? 'Your progress has been saved locally on this device.'
                  : 'Review the explanations below and retake the quiz to pass this module.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>
              {onNextModule ? (
                <button
                  type="button"
                  onClick={onNextModule}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                >
                  <span>Next Module</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGoCertificate}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                >
                  <span>View Certificate</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Question-by-Question Review */}
          <div className="space-y-4">
            {module.questions.map((q, idx) => {
              const userChoice = lastAttempt.selectedAnswers[q.id];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="text-slate-500 tabular-nums">Question {idx + 1}</span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <XCircle className="w-4 h-4" /> Incorrect
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{q.questionText}</h3>
                  <div className="text-sm space-y-1">
                    <div className="text-slate-600">
                      Your answer:{' '}
                      <span className={isCorrect ? 'font-medium text-emerald-800' : 'font-medium text-red-800'}>
                        {typeof userChoice === 'number' ? q.options[userChoice] : 'Not answered'}
                      </span>
                    </div>
                    {!isCorrect && (
                      <div className="text-slate-700">
                        Safe answer:{' '}
                        <span className="font-semibold text-emerald-800">{q.options[q.correctIndex]}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
