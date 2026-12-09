import React, {useState} from 'react';
import type {User} from 'firebase/auth';
import {ArrowRight, CheckCircle2, Eye, LogIn, ShieldCheck} from 'lucide-react';
import {LEARNING_MODULES, PROJECT_META} from '../data/cybershieldData';
import {AudienceGroup, QuizAttempt} from '../types/cybershield';
import {SafeImage} from './Navigation';

interface ModulesHomeViewProps {
  user: User | null;
  displayName: string;
  audienceGroup: AudienceGroup;
  seniorMode: boolean;
  completedLessons: string[];
  practiceCompleted: Record<string, boolean>;
  quizResults: Record<string, QuizAttempt>;
  passedCount: number;
  averageScore: number;
  onUpdateProfile: (
    updates: {displayName?: string; audienceGroup?: AudienceGroup; seniorMode?: boolean},
    options?: {syncCloud?: boolean},
  ) => void;
  onPersistProfileName: () => void;
  onOpenAuth: () => void;
  onSelectModule: (moduleId: string) => void;
  onGoPractice: () => void;
}

export const ModulesHomeView: React.FC<ModulesHomeViewProps> = ({
  user,
  displayName,
  audienceGroup,
  seniorMode,
  practiceCompleted,
  quizResults,
  passedCount,
  averageScore,
  onUpdateProfile,
  onPersistProfileName,
  onOpenAuth,
  onSelectModule,
  onGoPractice,
}) => {
  const [filter, setFilter] = useState<'all' | 'payments' | 'seniors'>('all');

  const filteredModules = LEARNING_MODULES.filter((mod) => {
    if (filter === 'payments') {
      return ['phishing-awareness', 'upi-payment-safety', 'shopping-job-scams'].includes(mod.id);
    }
    if (filter === 'seniors') {
      return ['senior-citizen-awareness', 'social-media-safety', 'mobile-account-security'].includes(mod.id);
    }
    return true;
  });

  const practicePassedCount = Object.values(practiceCompleted).filter(Boolean).length;

  const nextRecommendedModule =
    LEARNING_MODULES.find((m) => !quizResults[m.id]?.passed) || LEARNING_MODULES[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Split Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="space-y-4">
            <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
              <span>{PROJECT_META.institution}</span>
              <span aria-hidden="true">·</span>
              <span>Course {PROJECT_META.courseCode}</span>
              <span aria-hidden="true">·</span>
              <span>Students &amp; Senior Citizens</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold font-display text-slate-900 leading-[1.15] tracking-tight">
              Recognize digital scams before you click, reply, or pay.
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Learn everyday cyber safety in plain language: inspect fake UPI requests, phishing links, and impersonation calls, then test your readiness offline.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectModule(nextRecommendedModule.id)}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <span>
                {passedCount === 0
                  ? 'Start Module 01'
                  : passedCount < LEARNING_MODULES.length
                    ? `Continue: ${nextRecommendedModule.title}`
                    : 'Review Modules'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoPractice}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <span>Open Practice Lab</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-3xl border border-slate-200 bg-white min-h-[240px]">
          <SafeImage
            src="/src/assets/images/hero_cybershield_safety_1796558825717.jpg"
            alt="Student and senior citizen reviewing mobile safety together"
            fallbackLabel="CyberShield Education"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4-Column KPI Summary Strip */}
      <section aria-label="Learning progress summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Modules Passed</div>
          <div className="mt-2 text-2xl font-bold font-display text-slate-900 tabular-nums">
            {passedCount} / {LEARNING_MODULES.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Learn · Test · Review</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Practice Lab</div>
          <div className="mt-2 text-2xl font-bold font-display text-slate-900 tabular-nums">
            {practicePassedCount} / 6
          </div>
          <div className="mt-1 text-xs text-slate-500">Scam spotter checks</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">Quiz Average</div>
          <div className="mt-2 text-2xl font-bold font-display text-slate-900 tabular-nums">
            {averageScore > 0 ? `${averageScore}%` : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">75% required per module</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">India Cyber Helpline</div>
          <div className="mt-2 text-2xl font-bold font-mono text-blue-700 tabular-nums">1930</div>
          <div className="mt-1 text-xs text-slate-500">cybercrime.gov.in</div>
        </div>
      </section>

      {/* Learner Setup & Accessibility Toolbar */}
      <section
        aria-label="Learner profile and readability settings"
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
          <div className="flex-1 max-w-xs">
            <label htmlFor="learner-name-input" className="block text-xs font-medium text-slate-600 mb-1.5">
              Learner Name (for Certificate)
            </label>
            <input
              id="learner-name-input"
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => onUpdateProfile({displayName: e.target.value}, {syncCloud: false})}
              onBlur={onPersistProfileName}
              placeholder="Enter your display name"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">Learner Group</span>
            <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200">
              {(
                [
                  {id: 'student', label: 'Student'},
                  {id: 'senior', label: 'Senior Citizen'},
                  {id: 'general', label: 'Family'},
                ] as {id: AudienceGroup; label: string}[]
              ).map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => onUpdateProfile({audienceGroup: grp.id})}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    audienceGroup === grp.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {user ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Synced · Account</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-blue-700" />
                <span>Sign In to Sync</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onUpdateProfile({seniorMode: !seniorMode})}
            aria-pressed={seniorMode}
            className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              seniorMode
                ? 'bg-blue-50 border-blue-700 text-blue-800'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{seniorMode ? 'Large Text: On' : 'Senior Large Text'}</span>
          </button>
        </div>
      </section>

      {/* Core Learning Modules Grid */}
      <section aria-label="Core learning modules" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-display text-slate-900">Core Cyber-Safety Modules</h2>
            <p className="text-sm text-slate-600 mt-1">
              Complete all 6 lessons and pass their quizzes to unlock your CyberShield Certificate.
            </p>
          </div>

          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All (6)
            </button>
            <button
              type="button"
              onClick={() => setFilter('payments')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'payments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Payments &amp; Links
            </button>
            <button
              type="button"
              onClick={() => setFilter('seniors')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'seniors' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Seniors &amp; Mobile
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((mod) => {
            const attempt = quizResults[mod.id];
            const passed = attempt?.passed;
            return (
              <article
                key={mod.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  {mod.coverImage ? (
                    <div className="h-44 overflow-hidden border-b border-slate-100 bg-slate-50">
                      <SafeImage
                        src={mod.coverImage}
                        alt={mod.title}
                        fallbackLabel={mod.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-24 px-6 flex items-center justify-between border-b border-slate-100 bg-slate-50/70">
                      <span className="font-mono text-2xl font-bold text-slate-300 tabular-nums">
                        0{mod.order}
                      </span>
                      <ShieldCheck className="w-6 h-6 text-blue-700" />
                    </div>
                  )}

                  <div className="p-6 space-y-2.5">
                    <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                      <span className="tabular-nums">0{mod.order}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mod.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{mod.durationMinutes} min</span>
                    </div>

                    <h3 className="text-lg font-bold font-display text-slate-900">{mod.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{mod.summary}</p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    {passed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="text-emerald-800 tabular-nums">Passed · {attempt.percentage}%</span>
                      </>
                    ) : attempt ? (
                      <span className="text-amber-700 tabular-nums">Last Score · {attempt.percentage}%</span>
                    ) : (
                      <span className="text-slate-500">{mod.questions.length} quiz questions</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {passed ? 'Review' : 'Open Lesson'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
