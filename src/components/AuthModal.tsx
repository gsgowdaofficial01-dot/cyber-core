import React from 'react';
import {CheckCircle2, LogOut, ShieldCheck, X} from 'lucide-react';
import type {User} from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  authLoading,
  authError,
  onSignInGoogle,
  onSignOut,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="auth-modal-title" className="text-xl font-bold font-display text-slate-900">
              {user ? 'Learner Account' : 'Sign In to CyberShield'}
            </h2>
            <p className="text-sm text-slate-600">
              {user
                ? 'Your lessons, quiz scores, and certificate are synced to your account.'
                : 'Sign in with Google to save your cyber-safety progress and certificate across mobile and desktop.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in dialog"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {authError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs sm:text-sm text-red-900">
            {authError}
          </div>
        )}

        {user ? (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center gap-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Learner'}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full border border-slate-200 object-cover shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center shrink-0">
                  {(user.displayName || user.email || 'C').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {user.displayName || 'CyberShield Learner'}
                </div>
                <div className="text-xs text-slate-500 truncate">{user.email}</div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Continue Learning
              </button>
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onSignOut()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>{authLoading ? 'Signing Out...' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onSignInGoogle()}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5 bg-white rounded-full p-0.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
              <span>{authLoading ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
            </button>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>
                CyberShield only reads your basic display name for your certificate. We never ask for bank PINs, passwords, or OTPs.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
