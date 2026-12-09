/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useState} from 'react';
import {AuthModal} from './components/AuthModal';
import {CertificateView} from './components/CertificateView';
import {LoginGateView} from './components/LoginGateView';
import {ModuleDetailView} from './components/ModuleDetailView';
import {ModulesHomeView} from './components/ModulesHomeView';
import {Navigation, OfflineIndicator} from './components/Navigation';
import {PracticeLabView} from './components/PracticeLabView';
import {SurveyAndResourcesView} from './components/SurveyAndResourcesView';
import {LEARNING_MODULES, PROJECT_META} from './data/cybershieldData';
import {useLearnerState} from './hooks/useLearnerState';
import {AppTab} from './types/cybershield';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('modules');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [guestMode, setGuestMode] = useState(false);

  const {
    state,
    user,
    authReady,
    authLoading,
    authError,
    passedCount,
    averageScore,
    eligibleForCertificate,
    signInWithGoogle,
    signOutUser,
    updateProfile,
    persistProfileNameToCloud,
    markLessonRead,
    recordPractice,
    submitQuizAttempt,
    issueCertificate,
    addSurveyEntry,
    resetProgress,
  } = useLearnerState();

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setSelectedModuleId(null);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenModule = (moduleId: string) => {
    setActiveTab('modules');
    setSelectedModuleId(moduleId);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSignOut = async () => {
    await signOutUser();
    setGuestMode(false);
    setShowAuthModal(false);
    setActiveTab('modules');
    setSelectedModuleId(null);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <div className="text-xl font-bold font-display text-slate-900">CyberShield</div>
          <p className="text-sm text-slate-500">Checking your learning session…</p>
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return (
      <>
        <LoginGateView
          audienceGroup={state.profile.audienceGroup}
          seniorMode={state.profile.seniorMode}
          authLoading={authLoading}
          authError={authError}
          onSelectAudience={(audienceGroup) => updateProfile({audienceGroup}, {syncCloud: false})}
          onToggleSeniorMode={() =>
            updateProfile({seniorMode: !state.profile.seniorMode}, {syncCloud: false})
          }
          onSignInGoogle={signInWithGoogle}
          onContinueGuest={() => setGuestMode(true)}
        />
        <OfflineIndicator />
      </>
    );
  }

  const selectedModule = selectedModuleId
    ? LEARNING_MODULES.find((m) => m.id === selectedModuleId)
    : undefined;

  const nextModule = selectedModule
    ? LEARNING_MODULES.find((m) => m.order === selectedModule.order + 1)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navigation
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        seniorMode={state.profile.seniorMode}
        onToggleSeniorMode={() => updateProfile({seniorMode: !state.profile.seniorMode})}
        user={user}
        authReady={authReady}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      <main className="flex-1 pb-24 md:pb-12">
        {activeTab === 'modules' && selectedModule ? (
          <ModuleDetailView
            module={selectedModule}
            existingAttempt={state.quizResults[selectedModule.id]}
            onBack={() => setSelectedModuleId(null)}
            onMarkRead={markLessonRead}
            onSubmitQuiz={submitQuizAttempt}
            onNextModule={nextModule ? () => handleOpenModule(nextModule.id) : undefined}
            onGoCertificate={() => handleSelectTab('certificate')}
          />
        ) : activeTab === 'modules' ? (
          <ModulesHomeView
            user={user}
            displayName={state.profile.displayName}
            audienceGroup={state.profile.audienceGroup}
            seniorMode={state.profile.seniorMode}
            completedLessons={state.completedLessons}
            practiceCompleted={state.practiceCompleted}
            quizResults={state.quizResults}
            passedCount={passedCount}
            averageScore={averageScore}
            onUpdateProfile={updateProfile}
            onPersistProfileName={persistProfileNameToCloud}
            onOpenAuth={() => setShowAuthModal(true)}
            onSelectModule={handleOpenModule}
            onGoPractice={() => handleSelectTab('practice')}
          />
        ) : activeTab === 'practice' ? (
          <PracticeLabView
            practiceCompleted={state.practiceCompleted}
            onRecordPractice={recordPractice}
            onOpenRelatedModule={handleOpenModule}
          />
        ) : activeTab === 'certificate' ? (
          <CertificateView
            displayName={state.profile.displayName}
            audienceGroup={state.profile.audienceGroup}
            quizResults={state.quizResults}
            passedCount={passedCount}
            averageScore={averageScore}
            eligibleForCertificate={eligibleForCertificate}
            certificateId={state.certificateId}
            certificateIssuedAt={state.certificateIssuedAt}
            onIssueCertificate={issueCertificate}
            onOpenModule={handleOpenModule}
            onResetProgress={resetProgress}
          />
        ) : (
          <SurveyAndResourcesView
            surveyEntries={state.surveyEntries}
            onAddSurveyEntry={addSurveyEntry}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-6 px-4 sm:px-6 mb-16 md:mb-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            {PROJECT_META.title} · {PROJECT_META.institution} · {PROJECT_META.department} ({PROJECT_META.courseCode})
          </div>
          <div>
            Educational platform only · Emergency Cyber Fraud Helpline:{' '}
            <span className="font-mono font-semibold text-slate-800">1930</span>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        user={user}
        authLoading={authLoading}
        authError={authError}
        onSignInGoogle={signInWithGoogle}
        onSignOut={handleSignOut}
      />

      <OfflineIndicator />
    </div>
  );
}
