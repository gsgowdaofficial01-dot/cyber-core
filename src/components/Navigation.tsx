import React, {useState} from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  WifiOff,
} from 'lucide-react';
import {AppTab} from '../types/cybershield';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

interface NavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  seniorMode: boolean;
  onToggleSeniorMode: () => void;
  passedCount: number;
  totalModules: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  seniorMode,
  onToggleSeniorMode,
}) => {
  const {isInstallable, isInstalled, install} = usePWAInstall();

  const navItems: {id: AppTab; label: string; mobileLabel: string; icon: React.ReactNode}[] = [
    {id: 'modules', label: 'Modules', mobileLabel: 'Modules', icon: <BookOpen className="w-5 h-5" />},
    {id: 'practice', label: 'Practice Lab', mobileLabel: 'Practice', icon: <AlertTriangle className="w-5 h-5" />},
    {id: 'certificate', label: 'Certificate', mobileLabel: 'Certificate', icon: <Award className="w-5 h-5" />},
    {id: 'survey', label: 'Survey & Help', mobileLabel: 'Survey', icon: <ClipboardList className="w-5 h-5" />},
  ];

  return (
    <>
      {/* Desktop Top Bar — Strictly 3 zones separated by gap-8 */}
      <header className="no-print hidden md:block sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('modules')}
            className="text-xl font-bold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded"
          >
            CyberShield
          </button>

          {/* Zone 2: 4 concise single-line text navigation links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                    isActive
                      ? 'text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (shows Install App only when browser natively supports it and not already installed) */}
          <div className="shrink-0">
            {isInstallable && !isInstalled ? (
              <button
                type="button"
                onClick={() => void install()}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Download className="w-4 h-4" />
                <span>Install App</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleSeniorMode}
                aria-pressed={seniorMode}
                className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  seniorMode
                    ? 'bg-blue-700 border-blue-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>{seniorMode ? 'Large Text: On' : 'Large Text'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar (56px height) */}
      <header className="no-print md:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectTab('modules')}
          className="text-lg font-bold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          CyberShield
        </button>

        <div className="flex items-center gap-2">
          {isInstallable && !isInstalled && (
            <button
              type="button"
              onClick={() => void install()}
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSeniorMode}
            aria-pressed={seniorMode}
            title="Toggle Senior-Friendly Larger Text"
            className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              seniorMode
                ? 'bg-blue-50 border-blue-700 text-blue-800'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {seniorMode ? 'Text: Large' : 'Aa Large Text'}
          </button>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (64px height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive ? 'text-blue-700 font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span className="text-[11px] leading-tight tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed bottom-20 md:bottom-5 left-4 right-4 md:right-auto z-50 flex items-center gap-2.5 rounded-xl bg-amber-700 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Mode — Cached CyberShield lessons and quizzes remain active.</span>
    </div>
  );
};

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
}> = ({src, alt, className = '', fallbackLabel}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-6 text-center ${className}`}
      >
        <CheckCircle2 className="w-8 h-8 text-blue-700 mb-2" />
        <span className="text-xs font-medium text-slate-700">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
