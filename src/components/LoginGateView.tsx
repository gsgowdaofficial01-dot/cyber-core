import React from 'react';
import {ArrowRight, Award, BookOpen, Eye, ShieldCheck} from 'lucide-react';
import {PROJECT_META} from '../data/cybershieldData';
import {AudienceGroup} from '../types/cybershield';
import {SafeImage} from './Navigation';

interface LoginGateViewProps {
  audienceGroup: AudienceGroup;
  seniorMode: boolean;
  authLoading: boolean;
  authError: string | null;
  onSelectAudience: (group: AudienceGroup) => void;
  onToggleSeniorMode: () => void;
  onSignInGoogle: () => Promise<void>;
  onContinueGuest: () => void;
}

export const LoginGateView: React.FC<LoginGateViewProps> = ({
  audienceGroup,
  seniorMode,
  authLoading,
  authError,
  onSelectAudience,
  onToggleSeniorMode,
  onSignInGoogle,
  onContinueGuest,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Minimal Top Brand Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <div className="text-xl font-bold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            CyberShield
          </div>

          <button
            type="button"
            onClick={onToggleSeniorMode}
            aria-pressed={seniorMode}
            className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              seniorMode
                ? 'bg-blue-700 border-blue-700 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{seniorMode ? 'Large Text: On' : 'Aa Large Text'}</span>
          </button>
        </div>
      </header>

      {/* Main Centered Two-Column Entry Gate */}
      <main className="flex-1 flex items-center py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Sign-In Form Card */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
                <span>{PROJECT_META.institution}</span>
                <span aria-hidden="true">·</span>
                <span>Course {PROJECT_META.courseCode}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold font-display text-slate-900 leading-[1.15] tracking-tight">
                Sign in to start your CyberShield training.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed">
                Practice spotting phishing links, UPI collect scams, and impersonation calls—then save your quiz progress and earn your completion certificate.
              </p>
            </div>

            <div className="space-y-5">
              {/* Stakeholder Group Pre-Selection */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Select Your Learner Track
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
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
                      onClick={() => onSelectAudience(grp.id)}
                      className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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

              {authError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs sm:text-sm text-red-900">
                  {authError}
                </div>
              )}

              {/* Primary Sign-In CTA */}
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void onSignInGoogle()}
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                >
                  <svg
                    className="w-5 h-5 bg-white rounded-full p-0.5 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>{authLoading ? 'Signing in...' : 'Continue with Google'}</span>
                </button>

                <button
                  type="button"
                  onClick={onContinueGuest}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Continue Offline as Guest</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>
                  CyberShield never asks for bank PINs, OTPs, or financial passwords. Signing in only saves your learning progress and certificate.
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase & Learning Flow Overview */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl overflow-hidden flex flex-col justify-between">
            <div className="h-64 sm:h-80 lg:flex-1 overflow-hidden border-b border-slate-100 bg-slate-50">
              <SafeImage
                src="/src/assets/images/hero_cybershield_safety_1796558825717.jpg"
                alt="Student and senior citizen learning digital safety together"
                fallbackLabel="CyberShield Learning Platform"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>01. Learn</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Six short modules on UPI, phishing, social media, and call scams.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>02. Practice</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Inspect realistic fictional scam messages before choosing safe actions.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>03. Certify</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pass all module quizzes to unlock your downloadable CyberShield certificate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
