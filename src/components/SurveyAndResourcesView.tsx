import React, {useState} from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  PhoneCall,
} from 'lucide-react';
import {LEARNING_MODULES, OFFICIAL_RESOURCES, PROJECT_META} from '../data/cybershieldData';
import {AudienceGroup, SurveyEntry} from '../types/cybershield';

interface SurveyAndResourcesViewProps {
  surveyEntries: SurveyEntry[];
  onAddSurveyEntry: (entry: Omit<SurveyEntry, 'id' | 'submittedAt'>) => void;
}

export const SurveyAndResourcesView: React.FC<SurveyAndResourcesViewProps> = ({
  surveyEntries,
  onAddSurveyEntry,
}) => {
  const [consentGiven, setConsentGiven] = useState(false);
  const [audienceGroup, setAudienceGroup] = useState<AudienceGroup>('student');
  const [confidenceBefore, setConfidenceBefore] = useState(3);
  const [confidenceAfter, setConfidenceAfter] = useState(5);
  const [mostUsefulModule, setMostUsefulModule] = useState(LEARNING_MODULES[1].title);
  const [readabilityRating, setReadabilityRating] = useState<'Clear' | 'Needs Simplification'>('Clear');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [surveySaved, setSurveySaved] = useState(false);

  const handleSubmitSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentGiven) return;
    onAddSurveyEntry({
      consentGiven,
      audienceGroup,
      confidenceBefore,
      confidenceAfter,
      mostUsefulModule,
      readabilityRating,
      feedbackNote: feedbackNote.trim(),
    });
    setFeedbackNote('');
    setSurveySaved(true);
    setTimeout(() => setSurveySaved(false), 3500);
  };

  const handleExportCSV = () => {
    const header = [
      'id',
      'submittedAt',
      'consentGiven',
      'audienceGroup',
      'confidenceBefore',
      'confidenceAfter',
      'mostUsefulModule',
      'readabilityRating',
      'feedbackNote',
    ].join(',');
    const rows = surveyEntries.map((entry) =>
      [
        entry.id,
        entry.submittedAt,
        entry.consentGiven,
        entry.audienceGroup,
        entry.confidenceBefore,
        entry.confidenceAfter,
        `"${entry.mostUsefulModule.replace(/"/g, '""')}"`,
        entry.readabilityRating,
        `"${entry.feedbackNote.replace(/"/g, '""')}"`,
      ].join(','),
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CyberShield_Anonymized_Survey_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Awareness Survey and Cyber Safety Helplines"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {PROJECT_META.institution} · {PROJECT_META.department} · {PROJECT_META.courseCode}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display text-slate-900">
            Feedback Survey &amp; Cyber Helplines
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600 max-w-2xl">
            Submit anonymized learning feedback for the CyberShield community evaluation or access official Indian cybercrime reporting portals.
          </p>
        </div>

        <a
          href={PROJECT_META.officialPortal}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 whitespace-nowrap self-start sm:self-center"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Helpline 1930 · Report Fraud</span>
        </a>
      </div>

      {/* Consent-Based Awareness & Usability Evaluation Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-blue-700" />
              <span>Consent-Based Awareness Survey Form</span>
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Collects anonymized pre/post confidence and readability feedback. Zero personal identifiers, OTPs, passwords, or bank details are collected.
            </p>
          </div>

          {surveyEntries.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-blue-700" />
              <span>Export CSV ({surveyEntries.length})</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitSurvey} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="survey-group" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Participant Group
              </label>
              <select
                id="survey-group"
                value={audienceGroup}
                onChange={(e) => setAudienceGroup(e.target.value as AudienceGroup)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
              >
                <option value="student">Student</option>
                <option value="senior">Senior Citizen</option>
                <option value="general">Family / General</option>
              </select>
            </div>

            <div>
              <label htmlFor="survey-before" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confidence Before (1–5)
              </label>
              <select
                id="survey-before"
                value={confidenceBefore}
                onChange={(e) => setConfidenceBefore(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 tabular-nums focus:bg-white focus:border-blue-700 focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="survey-after" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confidence After (1–5)
              </label>
              <select
                id="survey-after"
                value={confidenceAfter}
                onChange={(e) => setConfidenceAfter(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 tabular-nums focus:bg-white focus:border-blue-700 focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="survey-readability" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Language &amp; Readability
              </label>
              <select
                id="survey-readability"
                value={readabilityRating}
                onChange={(e) =>
                  setReadabilityRating(e.target.value as 'Clear' | 'Needs Simplification')
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
              >
                <option value="Clear">Clear &amp; Easy to Understand</option>
                <option value="Needs Simplification">Needs Simplification</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="survey-module" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Most Useful Module
              </label>
              <select
                id="survey-module"
                value={mostUsefulModule}
                onChange={(e) => setMostUsefulModule(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
              >
                {LEARNING_MODULES.map((m) => (
                  <option key={m.id} value={m.title}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="survey-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Optional Anonymized Feedback (No personal info)
              </label>
              <input
                id="survey-note"
                type="text"
                value={feedbackNote}
                onChange={(e) => setFeedbackNote(e.target.value)}
                placeholder="e.g. Large text toggle helped read UPI rules clearly"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
            />
            <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong>Informed Consent:</strong> I voluntarily submit this anonymized educational feedback for the CyberShield Community Project ({PROJECT_META.courseCode}). No phone number, email, OTP, password, or bank data is collected.
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={!consentGiven}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Save Anonymized Response
            </button>
            {surveySaved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Recorded locally on device.
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Official Indian Cyber-Safety Reference Directory */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold font-display text-slate-900">
          Verified Indian Cyber-Safety Resources
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OFFICIAL_RESOURCES.map((res) => (
            <a
              key={res.url}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-slate-200 p-4 hover:border-blue-700/50 hover:bg-slate-50/70 transition-colors flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900">{res.name}</div>
                <div className="text-xs text-slate-600 leading-relaxed">{res.purpose}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
