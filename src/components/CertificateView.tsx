import React, {useState} from 'react';
import {Award, CheckCircle2, Download, Printer, RotateCcw} from 'lucide-react';
import {LEARNING_MODULES, PROJECT_META} from '../data/cybershieldData';
import {AudienceGroup, QuizAttempt} from '../types/cybershield';

interface CertificateViewProps {
  displayName: string;
  audienceGroup: AudienceGroup;
  quizResults: Record<string, QuizAttempt>;
  passedCount: number;
  averageScore: number;
  eligibleForCertificate: boolean;
  certificateId: string | null;
  certificateIssuedAt: string | null;
  onIssueCertificate: (name: string) => void;
  onOpenModule: (moduleId: string) => void;
  onResetProgress: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  displayName,
  audienceGroup,
  quizResults,
  passedCount,
  averageScore,
  eligibleForCertificate,
  certificateId,
  certificateIssuedAt,
  onIssueCertificate,
  onOpenModule,
  onResetProgress,
}) => {
  const [nameInput, setNameInput] = useState(displayName);
  const [confirmReset, setConfirmReset] = useState(false);

  const audienceLabel =
    audienceGroup === 'senior'
      ? 'Senior Citizen Learner'
      : audienceGroup === 'student'
        ? 'Student Learner'
        : 'Community Learner';

  const handleDownloadPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CYBERSHIELD · DIGITAL SCAM AWARENESS PLATFORM', canvas.width / 2, 150);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('Certificate of Completion', canvas.width / 2, 240);

    ctx.fillStyle = '#475569';
    ctx.font = '26px sans-serif';
    ctx.fillText('This certifies that', canvas.width / 2, 330);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText((displayName || nameInput || 'CyberShield Learner').trim(), canvas.width / 2, 420);

    ctx.fillStyle = '#475569';
    ctx.font = '24px sans-serif';
    ctx.fillText(
      `(${audienceLabel}) has successfully completed all 6 CyberShield safety modules`,
      canvas.width / 2,
      495,
    );
    ctx.fillText(
      `and passed all assessments with an average score of ${averageScore}%.`,
      canvas.width / 2,
      540,
    );

    ctx.fillStyle = '#334155';
    ctx.font = '20px sans-serif';
    ctx.fillText(
      `${PROJECT_META.institution} · Dept. of CSE · Course ${PROJECT_META.courseCode}`,
      canvas.width / 2,
      680,
    );

    const issuedDateStr = certificateIssuedAt
      ? new Date(certificateIssuedAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : new Date().toLocaleDateString('en-IN');

    ctx.fillStyle = '#64748B';
    ctx.font = '18px monospace';
    ctx.fillText(
      `Verification Ref: ${certificateId || 'CS-1BCP308'} · Issued: ${issuedDateStr}`,
      canvas.width / 2,
      780,
    );

    const link = document.createElement('a');
    link.download = `CyberShield_Certificate_${(displayName || 'Learner').replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section aria-label="Progress and Certificate" className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Progress Records &amp; Completion Certificate
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display text-slate-900">
            Learning Record &amp; Certificate
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pass all 6 module quizzes with 75% or higher to unlock and download your certificate.
          </p>
        </div>

        <div className="text-sm font-semibold text-slate-700 tabular-nums">
          Completed: {passedCount} / {LEARNING_MODULES.length} modules
        </div>
      </div>

      {/* Certificate Card */}
      <div className="bg-white border-2 border-blue-700/20 rounded-3xl p-6 sm:p-10 space-y-6">
        {eligibleForCertificate && certificateId ? (
          <div className="text-center space-y-5 py-4 border border-slate-200 rounded-2xl p-6 sm:p-10 bg-slate-50/40">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Award className="w-5 h-5" />
              <span>CYBERSHIELD · DIGITAL SAFETY EDUCATION</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold font-display text-slate-900">
              Certificate of Completion
            </h2>

            <p className="text-sm text-slate-600">This certifies that</p>

            <div className="text-2xl sm:text-3xl font-bold font-display text-slate-900">
              {displayName}
            </div>

            <p className="text-sm sm:text-base text-slate-700 max-w-xl mx-auto leading-relaxed">
              has completed all 6 CyberShield Digital Scam Awareness modules ({audienceLabel}) with a verified average score of{' '}
              <strong className="tabular-nums">{averageScore}%</strong>.
            </p>

            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-mono">
              <span>Ref: {certificateId}</span>
              <span>
                Issued:{' '}
                {certificateIssuedAt
                  ? new Date(certificateIssuedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Today'}
              </span>
            </div>

            <div className="no-print pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleDownloadPNG}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Award className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-bold font-display text-slate-900">
                  {eligibleForCertificate
                    ? 'Enter your name to generate your Certificate'
                    : `Complete ${LEARNING_MODULES.length - passedCount} more module(s) to unlock Certificate`}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Certificates are generated locally using your module quiz scores and display name.
                </p>
              </div>
            </div>

            {eligibleForCertificate && (
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter full name for certificate"
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!nameInput.trim()}
                  onClick={() => onIssueCertificate(nameInput)}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-40"
                >
                  Generate Certificate
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Module Progress Table */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold font-display text-slate-900">Module Quiz Breakdown</h2>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs font-medium text-slate-500 hover:text-red-700"
            >
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {LEARNING_MODULES.map((mod) => {
            const attempt = quizResults[mod.id];
            return (
              <div
                key={mod.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    0{mod.order}. {mod.title}
                  </div>
                  <div className="text-xs text-slate-500">{mod.category}</div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-xs font-semibold tabular-nums flex items-center gap-1.5">
                    {attempt?.passed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span className="text-emerald-800">
                          Passed · {attempt.score}/{attempt.total} ({attempt.percentage}%)
                        </span>
                      </>
                    ) : attempt ? (
                      <span className="text-amber-700">
                        Needs 75% · {attempt.score}/{attempt.total} ({attempt.percentage}%)
                      </span>
                    ) : (
                      <span className="text-slate-400">Not attempted</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenModule(mod.id)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {attempt?.passed ? 'Review' : 'Start'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
