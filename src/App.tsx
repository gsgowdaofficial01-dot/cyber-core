/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useState} from 'react';
import {CertificateView} from './components/CertificateView';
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

  const {
    state,
    passedCount,
    totalModules,
    averageScore,
    eligibleForCertificate,
    updateProfile,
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
        passedCount={passedCount}
        totalModules={totalModules}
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
            displayName={state.profile.displayName}
            audienceGroup={state.profile.audienceGroup}
            seniorMode={state.profile.seniorMode}
            completedLessons={state.completedLessons}
            practiceCompleted={state.practiceCompleted}
            quizResults={state.quizResults}
            passedCount={passedCount}
            averageScore={averageScore}
            onUpdateProfile={updateProfile}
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

      <OfflineIndicator />
    </div>
  );
}
