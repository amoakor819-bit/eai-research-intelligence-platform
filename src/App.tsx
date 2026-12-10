import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useEAIStore } from './services/store';
import { NavigationTab, UserProfile } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { MobileFAB } from './components/MobileFAB';
import { CommandPalette } from './components/CommandPalette';
import { AuthModal } from './components/AuthModal';
import { PublicWebsite } from './components/public/PublicWebsite';
import { EAILogo } from './components/EAILogo';

// Workspaces
import { OverviewDashboard } from './components/OverviewDashboard';
import { DecisionSupportWorkspace } from './components/DecisionSupportWorkspace';
import { PolicyMonitoringWorkspace } from './components/PolicyMonitoringWorkspace';
import { ResearchWorkspace } from './components/ResearchWorkspace';
import { DocumentsWorkspace } from './components/DocumentsWorkspace';
import { KnowledgeCentre } from './components/KnowledgeCentre';
import { ProjectsWorkspace } from './components/ProjectsWorkspace';
import { ReportsWorkspace } from './components/ReportsWorkspace';
import { DataAnalysisWorkspace } from './components/DataAnalysisWorkspace';
import { ResearchLibrary } from './components/ResearchLibrary';
import { GlobalSourceRegistry } from './components/assistant/GlobalSourceRegistry';
import { NotificationsView } from './components/NotificationsView';
import { SettingsView } from './components/SettingsView';
import { ProfileView } from './components/ProfileView';
import { InstitutionalMessagingWorkspace } from './components/messaging/InstitutionalMessagingWorkspace';
import { ExecutiveActivationModal } from './components/executive/ExecutiveActivationModal';
import { getPermissionsForRole } from './services/permissions';

// Flagship Research Assistant & Value Chain Workspaces
import { motion, AnimatePresence } from 'framer-motion';
import { ResearchAssistantHome } from './components/assistant/ResearchAssistantHome';
import { DataHubView } from './components/intelligence/DataHubView';
import { EvidenceMatrix } from './components/EvidenceMatrix';
import { IntelligenceHubView } from './components/intelligence/IntelligenceHubView';
import { PolicyAdvocacyView } from './components/intelligence/PolicyAdvocacyView';
import { PinnedBriefingItem } from './types/intelligencePlatform';
import {
  globalRetrievalService,
  EAIInternalSourceProvider,
  UploadedDocumentProvider,
} from './services/sourceRetrievalService';

export default function App() {
  const {
    theme,
    toggleTheme,
    setThemeMode,
    currentUser,
    switchUser,
    loginCustomUser,
    logout,
    allUsers,
    isDemoMode,
    isAuthLoading,
    isDataLoading,
    firebaseStatus,
    firebaseSignInWithEmail,
    firebaseSignUpWithEmail,
    firebaseSignInWithGoogle,
    firebaseRequestPasswordReset,
    // Projects
    projects,
    addProject,
    updateProject,
    deleteProject,
    // Documents
    documents,
    addDocument,
    updateDocument,
    deleteDocument,
    // Knowledge
    knowledgeItems,
    addKnowledgeItem,
    updateKnowledgeItem,
    deleteKnowledgeItem,
    // Research
    researchItems,
    saveResearchItem,
    deleteResearchItem,
    // Reports
    reports,
    addReport,
    updateReport,
    deleteReport,
    // Datasets
    datasets,
    addDataset,
    addDatasetInterpretation,
    deleteDataset,
    // Evidence & Data Intelligence (Step 4)
    evidenceItems,
    addEvidenceItem,
    updateEvidenceItem,
    verifyEvidenceItem,
    deleteEvidenceItem,
    // Institutional Issues & Decision Support (Phase 2 Step 5)
    institutionalIssues,
    addInstitutionalIssue,
    updateInstitutionalIssue,
    linkEntityToIssue,
    unlinkEntityFromIssue,
    deleteInstitutionalIssue,
    saveIntelligenceBrief,
    // Institutional Research & Policy Monitoring (Phase 2 Step 6)
    policyMonitoringItems,
    addPolicyMonitoringItem,
    updatePolicyMonitoringItem,
    verifyPolicyMonitoringItem,
    escalatePolicyMonitoringItem,
    linkEntityToPolicyMonitoring,
    unlinkEntityFromPolicyMonitoring,
    savePolicyMonitoringBrief,
    deletePolicyMonitoringItem,
    // Notifications
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
    // Audit Logs
    auditLogs,
    addAuditLog,
    updateProfile,
  } = useEAIStore();

  const [activeTab, setActiveTab] = useState<NavigationTab>('research-assistant');
  const [pinnedItems, setPinnedItems] = useState<PinnedBriefingItem[]>([]);

  const handlePinItem = (item: PinnedBriefingItem) => {
    setPinnedItems((prev) => {
      if (prev.some((p) => p.id === item.id)) return prev;
      return [item, ...prev];
    });
  };

  const handleUnpinItem = (id: string) => {
    setPinnedItems((prev) => prev.filter((p) => p.id !== id));
  };
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExecutiveActivationModalOpen, setIsExecutiveActivationModalOpen] = useState(false);
  const [pendingEmailAttachment, setPendingEmailAttachment] = useState<{
    title: string;
    filename: string;
    blob: Blob;
  } | undefined>(undefined);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'workspace' | 'public'>('workspace');

  // Cross-entity navigation drill-downs
  const [selectedDocId, setSelectedDocId] = useState<string | undefined>(undefined);
  const [selectedResearchId, setSelectedResearchId] = useState<string | undefined>(undefined);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);
  const [selectedReportId, setSelectedReportId] = useState<string | undefined>(undefined);
  const [selectedKnowledgeId, setSelectedKnowledgeId] = useState<string | undefined>(undefined);
  const [selectedIssueId, setSelectedIssueId] = useState<string | undefined>(undefined);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | undefined>(undefined);

  // Sync internal collections & documents to Global Source Retrieval Engine (Phase 3 Part 2)
  React.useEffect(() => {
    const internalProvider = new EAIInternalSourceProvider({
      evidenceItems,
      documents,
      knowledgeItems,
      researchDrafts: researchItems,
      reports,
      policyMonitoringItems,
      institutionalIssues,
    });
    const userDocsProvider = new UploadedDocumentProvider(documents);

    globalRetrievalService.registerProvider(internalProvider);
    globalRetrievalService.registerProvider(userDocsProvider);
  }, [
    evidenceItems,
    documents,
    knowledgeItems,
    researchItems,
    reports,
    policyMonitoringItems,
    institutionalIssues,
  ]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const handleSelectTab = (tab: NavigationTab) => {
    setActiveTab(tab);
  };

  const handleTriggerAction = (action: string) => {
    if (action === 'create-project') {
      setSelectedProjectId(undefined);
      setActiveTab('projects');
    } else if (action === 'new-research') {
      setSelectedResearchId(undefined);
      setActiveTab('research');
    } else if (action === 'upload-doc') {
      setSelectedDocId(undefined);
      setActiveTab('documents');
    } else if (action === 'new-policy') {
      setSelectedPolicyId(undefined);
      setActiveTab('policy-monitoring');
    } else if (action === 'new-issue') {
      setSelectedIssueId(undefined);
      setActiveTab('decision-support');
    } else if (action === 'add-evidence' || action === 'analyze-data') {
      setActiveTab('data-analysis');
    } else if (action === 'generate-report') {
      setSelectedReportId(undefined);
      setActiveTab('reports');
    } else if (action === 'new-knowledge') {
      setSelectedKnowledgeId(undefined);
      setActiveTab('knowledge');
    } else if (action === 'open-search') {
      setIsCommandPaletteOpen(true);
    }
  };

  const handleDrillDownIssue = (id: string) => {
    setSelectedIssueId(id);
    setActiveTab('decision-support');
  };

  const handleDrillDownDoc = (id: string) => {
    setSelectedDocId(id);
    setActiveTab('documents');
  };

  const handleDrillDownResearch = (id: string) => {
    setSelectedResearchId(id);
    setActiveTab('research');
  };

  const handleDrillDownProject = (id: string) => {
    setSelectedProjectId(id);
    setActiveTab('projects');
  };

  const handleDrillDownReport = (id: string) => {
    setSelectedReportId(id);
    setActiveTab('reports');
  };

  const handleDrillDownKnowledge = (id: string) => {
    setSelectedKnowledgeId(id);
    setActiveTab('knowledge');
  };

  const handleDrillDownPolicy = (id?: string) => {
    if (id) setSelectedPolicyId(id);
    setActiveTab('policy-monitoring');
  };

  const handleLogout = async () => {
    await logout();
    setViewMode('public');
  };

  // 1. Initial Authentication Loading State: Wait while Firebase determines session status
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#F9FAFC] dark:bg-[#0F2137] text-slate-900 dark:text-white flex flex-col items-center justify-center p-6 select-none font-sans transition-colors">
        <div className="flex flex-col items-center max-w-sm text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
          <EAILogo size="xl" />
          <div>
            <h1 className="font-serif font-bold text-xl text-[#0F2137] dark:text-white tracking-wide">
              Educate Africa Institute
            </h1>
            <p className="text-xs text-[#D49A3D] font-medium mt-0.5">
              Research Intelligence Platform • Ghana
            </p>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 rounded-full px-4 py-2 shadow-xs">
            <Loader2 className="h-4 w-4 animate-spin text-[#D49A3D]" />
            <span>Verifying institutional session credentials...</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Public Visitor State: Present the official institutional website
  if (!currentUser) {
    return (
      <>
        <PublicWebsite
          currentUser={null}
          onOpenPortal={() => setIsAuthModalOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          canClose={true}
          currentUser={null}
          onLoginCustom={(email, name, role) => {
            loginCustomUser(email, name, role);
            setViewMode('workspace');
          }}
          onSelectRole={(role) => {
            switchUser(role);
            setViewMode('workspace');
          }}
          onFirebaseSignIn={async (email, pass) => {
            if (firebaseSignInWithEmail) {
              await firebaseSignInWithEmail(email, pass);
              setViewMode('workspace');
            }
          }}
          onFirebaseSignUp={async (email, pass, name) => {
            if (firebaseSignUpWithEmail) {
              await firebaseSignUpWithEmail(email, pass, name);
              setViewMode('workspace');
            }
          }}
          onFirebaseGoogleSignIn={async () => {
            if (firebaseSignInWithGoogle) {
              await firebaseSignInWithGoogle();
              setViewMode('workspace');
            }
          }}
          onFirebasePasswordReset={firebaseRequestPasswordReset}
          isDemoMode={isDemoMode}
        />
      </>
    );
  }

  // 3. Authenticated Public Mode: If signed in and viewing the public institutional site
  if (viewMode === 'public') {
    return (
      <>
        <PublicWebsite
          currentUser={currentUser}
          onOpenPortal={() => setIsAuthModalOpen(true)}
          onReturnToDashboard={() => setViewMode('workspace')}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          canClose={true}
          currentUser={currentUser}
          onLoginCustom={loginCustomUser}
          onSelectRole={switchUser}
          onFirebaseSignIn={firebaseSignInWithEmail}
          onFirebaseSignUp={firebaseSignUpWithEmail}
          onFirebaseGoogleSignIn={firebaseSignInWithGoogle}
          onFirebasePasswordReset={firebaseRequestPasswordReset}
          isDemoMode={isDemoMode}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-[#D49A3D]/25 selection:text-[#0F2137] dark:selection:text-[#D49A3D]">
      {/* Institutional Top Navbar */}
      <Navbar
        currentUser={currentUser}
        allUsers={allUsers}
        onSwitchUser={switchUser}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCommand={() => setIsCommandPaletteOpen(true)}
        notifications={notifications}
        onSelectTab={handleSelectTab}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        isDemoMode={isDemoMode}
        onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
        onViewPublicSite={() => setViewMode('public')}
        onOpenExecutiveActivation={() => setIsExecutiveActivationModalOpen(true)}
      />

      {/* Top data loading indicator if connecting to Firestore */}
      {isDataLoading && (
        <div className="h-0.5 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-[#D49A3D] animate-pulse w-full origin-left" />
        </div>
      )}

      {/* Main Structural Frame: Collapsible Desktop Sidebar + Dynamic Workspace Viewport */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Collapsible Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          userRole={currentUser.role}
          userPermissions={currentUser.permissions}
          unreadNotificationsCount={unreadNotificationsCount}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        {/* Dynamic Workspace Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="w-full"
            >
              {/* Flagship: Global Research Assistant (Conversational Foundation) */}
              {activeTab === 'research-assistant' && (
                <ResearchAssistantHome
                  currentUser={currentUser}
                  onSelectTab={handleSelectTab}
                  onPinItem={handlePinItem}
                  pinnedItems={pinnedItems}
                />
              )}

              {/* Global Research Source Registry (Phase 3 Part 2) */}
              {activeTab === 'source-registry' && (
                <GlobalSourceRegistry
                  onSelectSource={(source) => {
                    // Optional callback hook
                  }}
                  onAskAssistantAboutSource={(source) => {
                    handleSelectTab('research-assistant');
                  }}
                />
              )}

              {/* Stage 1: Data Hub (Ingestion & Repositories) */}
              {activeTab === 'data-hub' && <DataHubView />}

              {/* Stage 2: Evidence Matrix (Synthesis & Fact Verification) */}
              {activeTab === 'evidence-matrix' && (
                <EvidenceMatrix
                  currentUser={currentUser}
                  evidenceItems={evidenceItems}
                  onAddEvidenceItem={addEvidenceItem}
                  onUpdateEvidenceItem={updateEvidenceItem}
                  onVerifyEvidenceItem={verifyEvidenceItem}
                  onDeleteEvidenceItem={deleteEvidenceItem}
                  projects={projects}
                  researchItems={researchItems}
                  documents={documents}
                  knowledgeItems={knowledgeItems}
                  datasets={datasets}
                />
              )}

              {/* Stage 3: Intelligence Hub (Gemini Advanced Analytics & Insight Extraction) */}
              {activeTab === 'intelligence-hub' && (
                <IntelligenceHubView
                  onPinItem={handlePinItem}
                  pinnedItems={pinnedItems}
                  onUnpinItem={handleUnpinItem}
                />
              )}

              {/* Stage 4: Decision Support (Scenarios, Predictive Modeling & ROI) */}
              {activeTab === 'decision-support' && (
                <DecisionSupportWorkspace
                  currentUser={currentUser}
                  institutionalIssues={institutionalIssues}
                  evidenceItems={evidenceItems}
                  researchItems={researchItems}
                  projects={projects}
                  knowledgeItems={knowledgeItems}
                  documents={documents}
                  reports={reports}
                  onAddIssue={addInstitutionalIssue}
                  onUpdateIssue={updateInstitutionalIssue}
                  onDeleteIssue={deleteInstitutionalIssue}
                  onLinkEntity={linkEntityToIssue}
                  onUnlinkEntity={unlinkEntityFromIssue}
                  onSaveBrief={saveIntelligenceBrief}
                  onDrillDownResearch={handleDrillDownResearch}
                  onDrillDownProject={handleDrillDownProject}
                  onDrillDownDoc={handleDrillDownDoc}
                  onDrillDownReport={handleDrillDownReport}
                  initialSelectedIssueId={selectedIssueId}
                />
              )}

              {/* Stage 5: Policy & Advocacy (Automated Briefs, Whitepapers & Policy Action) */}
              {activeTab === 'policy-advocacy' && (
                <PolicyAdvocacyView
                  onPinItem={handlePinItem}
                  pinnedItems={pinnedItems}
                />
              )}

              {activeTab === 'overview' && (
                <OverviewDashboard
                  currentUser={currentUser}
                  projects={projects}
                  documents={documents}
                  researchItems={researchItems}
                  reports={reports}
                  evidenceItems={evidenceItems}
                  institutionalIssues={institutionalIssues}
                  policyMonitoringItems={policyMonitoringItems}
                  knowledgeItems={knowledgeItems}
                  datasets={datasets}
                  auditLogs={auditLogs}
                  onSelectTab={handleSelectTab}
                  onSelectDocument={handleDrillDownDoc}
                  onSelectResearch={handleDrillDownResearch}
                  onSelectProject={handleDrillDownProject}
                  onSelectReport={handleDrillDownReport}
                  onSelectIssue={handleDrillDownIssue}
                  onSelectPolicy={handleDrillDownPolicy}
                  onSelectKnowledge={handleDrillDownKnowledge}
                  onAddReport={addReport}
                  onAddAuditLog={addAuditLog}
                />
              )}

          {activeTab === 'policy-monitoring' && (
            <PolicyMonitoringWorkspace
              currentUser={currentUser}
              policyMonitoringItems={policyMonitoringItems}
              institutionalIssues={institutionalIssues}
              researchItems={researchItems}
              evidenceItems={evidenceItems}
              projects={projects}
              reports={reports}
              knowledgeItems={knowledgeItems}
              documents={documents}
              datasets={datasets}
              onAddPolicyItem={addPolicyMonitoringItem}
              onUpdatePolicyItem={updatePolicyMonitoringItem}
              onVerifyPolicyItem={verifyPolicyMonitoringItem}
              onEscalatePolicyItem={escalatePolicyMonitoringItem}
              onDeletePolicyItem={deletePolicyMonitoringItem}
              onLinkEntityToPolicy={linkEntityToPolicyMonitoring}
              onUnlinkEntityFromPolicy={unlinkEntityFromPolicyMonitoring}
              onSavePolicyMonitoringBrief={savePolicyMonitoringBrief}
              onDrillDownIssue={handleDrillDownIssue}
              onDrillDownResearch={handleDrillDownResearch}
              onDrillDownProject={handleDrillDownProject}
              onDrillDownReport={handleDrillDownReport}
              onDrillDownKnowledge={handleDrillDownKnowledge}
              onDrillDownDoc={handleDrillDownDoc}
              onDrillDownDataset={() => setActiveTab('data-analysis')}
              initialSelectedPolicyId={selectedPolicyId}
            />
          )}

          {activeTab === 'research' && (
            <ResearchWorkspace
              currentUser={currentUser}
              projects={projects}
              researchItems={researchItems}
              policyMonitoringItems={policyMonitoringItems}
              onSaveResearch={saveResearchItem}
              onDeleteResearch={deleteResearchItem}
              selectedResearchId={selectedResearchId}
              onOpenPolicyMonitoring={handleDrillDownPolicy}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsWorkspace
              currentUser={currentUser}
              documents={documents}
              projects={projects}
              onAddDocument={addDocument}
              onDeleteDocument={deleteDocument}
              onUpdateDocument={updateDocument}
              initialSelectedDocId={selectedDocId}
            />
          )}

          {activeTab === 'knowledge' && (
            <KnowledgeCentre
              currentUser={currentUser}
              knowledgeItems={knowledgeItems}
              onAddKnowledgeItem={addKnowledgeItem}
              onUpdateKnowledgeItem={updateKnowledgeItem}
              onDeleteKnowledgeItem={deleteKnowledgeItem}
              projects={projects}
              researchItems={researchItems}
              reports={reports}
              initialSelectedKnowledgeId={selectedKnowledgeId}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsWorkspace
              currentUser={currentUser}
              projects={projects}
              allUsers={allUsers}
              documents={documents}
              reports={reports}
              researchItems={researchItems}
              onAddProject={addProject}
              onUpdateProject={updateProject}
              onDeleteProject={deleteProject}
              initialSelectedProjectId={selectedProjectId}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsWorkspace
              currentUser={currentUser}
              reports={reports}
              documents={documents}
              projects={projects}
              researchItems={researchItems}
              knowledgeItems={knowledgeItems}
              datasets={datasets}
              evidenceItems={evidenceItems}
              onAddReport={addReport}
              onUpdateReport={updateReport}
              onDeleteReport={deleteReport}
              initialSelectedReportId={selectedReportId}
            />
          )}

          {activeTab === 'data-analysis' && (
            <DataAnalysisWorkspace
              currentUser={currentUser}
              datasets={datasets}
              onAddDataset={addDataset}
              onAddDatasetInterpretation={addDatasetInterpretation}
              onDeleteDataset={deleteDataset}
              evidenceItems={evidenceItems}
              onAddEvidenceItem={addEvidenceItem}
              onUpdateEvidenceItem={updateEvidenceItem}
              onVerifyEvidenceItem={verifyEvidenceItem}
              onDeleteEvidenceItem={deleteEvidenceItem}
              projects={projects}
              researchItems={researchItems}
              documents={documents}
              knowledgeItems={knowledgeItems}
              onInspectSource={(sourceType, sourceId) => {
                if (sourceType === 'Research') {
                  handleDrillDownResearch(sourceId);
                } else if (sourceType === 'Document') {
                  handleDrillDownDoc(sourceId);
                } else if (sourceType === 'Knowledge') {
                  setActiveTab('knowledge');
                } else if (sourceType === 'Dataset') {
                  setActiveTab('data-analysis');
                }
              }}
            />
          )}

          {activeTab === 'research-library' && (
            <ResearchLibrary
              currentUser={currentUser}
              items={knowledgeItems}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              currentUser={currentUser}
              notifications={notifications}
              onMarkAsRead={markNotificationAsRead}
              onMarkAllAsRead={markAllNotificationsAsRead}
              onClearNotifications={clearNotifications}
            />
          )}

          {activeTab === 'institutional-messaging' && (
            <InstitutionalMessagingWorkspace
              currentUser={currentUser}
              onNavigateTab={handleSelectTab}
              initialAttachment={pendingEmailAttachment}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              auditLogs={auditLogs}
              theme={theme}
              onToggleTheme={toggleTheme}
              onSetTheme={setThemeMode}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              allUsers={allUsers}
              onSwitchUser={(user: UserProfile) => switchUser(user.role)}
              isDemoMode={isDemoMode}
              onOpenExecutiveActivation={() => setIsExecutiveActivationModalOpen(true)}
            />
          )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Institutional Floating Action Button */}
      <MobileFAB
        activeTab={activeTab}
        userRole={currentUser.role}
        userPermissions={currentUser.permissions}
        onTriggerAction={handleTriggerAction}
        isModalOpen={isAuthModalOpen || isCommandPaletteOpen || isExecutiveActivationModalOpen}
      />

      {/* Modern Mobile Navigation Bar & Drawer */}
      <MobileNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        unreadCount={unreadNotificationsCount}
        userRole={currentUser.role}
        isExternalDrawerOpen={isMobileDrawerOpen}
        onToggleExternalDrawer={setIsMobileDrawerOpen}
      />

      {/* Global Command Palette (CTRL + K / CMD + K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        documents={documents}
        researchItems={researchItems}
        projects={projects}
        reports={reports}
        knowledgeItems={knowledgeItems}
        allUsers={allUsers}
        onSelectTab={handleSelectTab}
        onSelectDocument={handleDrillDownDoc}
        onSelectResearch={handleDrillDownResearch}
        onSelectProject={handleDrillDownProject}
        onSelectReport={handleDrillDownReport}
        onSelectKnowledge={handleDrillDownKnowledge}
        onTriggerAction={handleTriggerAction}
        userRole={currentUser.role}
      />

      {/* Authentication & Role-Based Permissions Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onLoginCustom={loginCustomUser}
        onSelectRole={switchUser}
        onFirebaseSignIn={firebaseSignInWithEmail}
        onFirebaseSignUp={firebaseSignUpWithEmail}
        onFirebaseGoogleSignIn={firebaseSignInWithGoogle}
        onFirebasePasswordReset={firebaseRequestPasswordReset}
        isDemoMode={isDemoMode}
      />

      {/* Executive Director Cryptographic Activation Modal */}
      <ExecutiveActivationModal
        isOpen={isExecutiveActivationModalOpen}
        onClose={() => setIsExecutiveActivationModalOpen(false)}
        currentUser={currentUser}
        onActivationSuccess={(role) => {
          if (currentUser) {
            updateProfile({
              role: 'executive_director',
              title: 'Executive Director',
              permissions: getPermissionsForRole('executive_director'),
            });
            addAuditLog(
              'Executive Director Elevation',
              `User ${currentUser.email} successfully activated the Executive Director role via verified single-use cryptographic token.`
            );
          }
        }}
      />
    </div>
  );
}
