import React, {useState} from 'react';
import {AlertTriangle, CheckCircle2, Eye, EyeOff, MessageSquareWarning, ShieldCheck, XCircle} from 'lucide-react';
import {PRACTICE_SCENARIOS} from '../data/cybershieldData';

interface PracticeLabViewProps {
  practiceCompleted: Record<string, boolean>;
  onRecordPractice: (scenarioId: string, passed: boolean) => void;
  onOpenRelatedModule: (moduleId: string) => void;
}

export const PracticeLabView: React.FC<PracticeLabViewProps> = ({
  practiceCompleted,
  onRecordPractice,
  onOpenRelatedModule,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showClues, setShowClues] = useState(false);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);

  const scenario = PRACTICE_SCENARIOS[activeIndex];
  const selectedChoice =
    selectedChoiceIdx !== null ? scenario.choices[selectedChoiceIdx] : null;

  const handleSelectScenario = (idx: number) => {
    setActiveIndex(idx);
    setShowClues(false);
    setSelectedChoiceIdx(null);
  };

  const handleChoose = (choiceIdx: number) => {
    setSelectedChoiceIdx(choiceIdx);
    const chosen = scenario.choices[choiceIdx];
    onRecordPractice(scenario.id, chosen.isSafe);
  };

  const completedCount = Object.values(practiceCompleted).filter(Boolean).length;

  return (
    <section aria-label="Interactive Scam Practice Lab" className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Learn → Practice → Test · Interactive Simulation
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display text-slate-900">
            Scam Spotter Practice Lab
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600 max-w-2xl">
            Inspect realistic fictional messages and calls before deciding how to respond.
          </p>
        </div>
        <div className="text-sm font-semibold text-slate-700 tabular-nums">
          Mastered: {completedCount} / {PRACTICE_SCENARIOS.length} scenarios
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {PRACTICE_SCENARIOS.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          const isPassed = practiceCompleted[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectScenario(idx)}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                isCurrent
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="tabular-nums">0{idx + 1}</span>
              <span>{item.channel}</span>
              {isPassed && (
                <CheckCircle2 className={`w-3.5 h-3.5 ${isCurrent ? 'text-white' : 'text-emerald-700'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Educational Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone (60%): Interactive Message / Call Inspection Stage */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                <MessageSquareWarning className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">{scenario.sender}</div>
                <div className="text-xs text-slate-500">
                  {scenario.channel} · {scenario.timestamp}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowClues((v) => !v)}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              {showClues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showClues ? 'Hide Clues' : 'Inspect Red Flags'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6">
            <p className="text-base sm:text-lg text-slate-900 leading-relaxed font-medium">
              {scenario.previewText}
            </p>
          </div>

          {showClues && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>Key Clues Observed</span>
              </div>
              <ul className="space-y-1.5 text-sm text-amber-950 list-disc pl-5">
                {scenario.highlightedClues.map((clue, i) => (
                  <li key={i}>{clue}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
            <span>Related Topic: {scenario.category}</span>
            <button
              type="button"
              onClick={() => onOpenRelatedModule(scenario.moduleId)}
              className="text-blue-700 font-semibold hover:underline"
            >
              Open Full Lesson →
            </button>
          </div>
        </div>

        {/* Right Zone (40%): Decision & Feedback Deck */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <div className="text-xs font-medium text-slate-500">Your Decision</div>
            <h2 className="mt-1 text-lg font-bold font-display text-slate-900">
              {scenario.promptQuestion}
            </h2>
          </div>

          <div className="space-y-3">
            {scenario.choices.map((choice, idx) => {
              const isSelected = selectedChoiceIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  className={`w-full text-left min-h-[48px] px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                    isSelected
                      ? choice.isSafe
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                        : 'bg-red-50 border-red-700 text-red-900'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>

          {selectedChoice && (
            <div
              className={`rounded-xl border p-4 space-y-2 ${
                selectedChoice.isSafe
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                {selectedChoice.isSafe ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Safe Decision</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-700" />
                    <span>Risky Choice — Try Again</span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed">{selectedChoice.feedback}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
