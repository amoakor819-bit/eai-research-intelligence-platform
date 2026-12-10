import { useState, useEffect, useCallback, useRef } from 'react';
import {
  UserProfile,
  UserRole,
  ProjectItem,
  DocumentItem,
  KnowledgeItem,
  ResearchItem,
  ReportItem,
  DatasetItem,
  NotificationItem,
  AuditLogEntry,
  EvidenceItem,
  EvidenceStatus,
  InstitutionalIssue,
  InstitutionalIntelligenceBrief,
  InstitutionalIssueStatus,
  PolicyMonitoringItem,
  PolicyMonitoringStatus,
  PolicyMonitoringBrief,
  NotificationCategory,
} from '../types';
import {
  loadStoredDemoAuth,
  saveStoredDemoAuth,
  INSTITUTIONAL_DEMO_PROFILES,
  subscribeToAuthState,
  signOutUser,
  signInWithEmail as firebaseSignInWithEmail,
  signUpWithEmail as firebaseSignUpWithEmail,
  signInWithGoogle as firebaseSignInWithGoogle,
  requestPasswordReset as firebaseRequestPasswordReset,
} from './auth';
import { getPermissionsForRole } from './permissions';
import {
  db,
  auth,
  isFirebaseInitialized,
  getFirebaseStatus,
  OperationType,
  handleFirestoreError,
} from './firebase';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';

const DEMO_STORAGE_KEYS = {
  THEME: 'eai_theme_mode_v3',
  PROJECTS: 'eai_projects_demo_v3',
  DOCUMENTS: 'eai_docs_demo_v3',
  KNOWLEDGE: 'eai_knowledge_demo_v3',
  RESEARCH: 'eai_research_demo_v3',
  REPORTS: 'eai_reports_demo_v3',
  DATASETS: 'eai_datasets_demo_v3',
  NOTIFICATIONS: 'eai_notifs_demo_v3',
  AUDIT_LOGS: 'eai_audit_logs_demo_v3',
  EVIDENCE: 'eai_evidence_demo_v4',
  ISSUES: 'eai_issues_demo_v1',
  POLICY_MONITORING: 'eai_policy_monitoring_demo_v1',
};

// Helper: strips undefined values recursively (including within nested objects in arrays) which cause Firestore write exceptions
function cleanData<T extends Record<string, any>>(obj: T): Record<string, any> {
  function sanitize(val: any): any {
    if (val === undefined) return undefined;
    if (val === null) return null;
    if (Array.isArray(val)) {
      return val
        .map((item) => sanitize(item))
        .filter((item) => item !== undefined);
    }
    if (typeof val === 'object') {
      const outObj: Record<string, any> = {};
      for (const [k, v] of Object.entries(val)) {
        if (v === undefined) continue;
        const sanitizedChild = sanitize(v);
        if (sanitizedChild !== undefined) {
          outObj[k] = sanitizedChild;
        }
      }
      return outObj;
    }
    return val;
  }

  return (sanitize(obj) as Record<string, any>) || {};
}

export function useEAIStore() {
  const firebaseReady = isFirebaseInitialized();
  const productionBuild = Boolean((import.meta as any).env?.PROD);

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEYS.THEME, theme);
    } catch {
      // Safe fallback if localStorage is unavailable
    }
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setThemeMode = (mode: 'light' | 'dark') => {
    setTheme(mode);
  };

  // Auth State
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(firebaseReady);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(firebaseReady);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  // Core Data States - Strictly live from Firestore, never fake mock data
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);
  const [researchItems, setResearchItems] = useState<ResearchItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [institutionalIssues, setInstitutionalIssues] = useState<InstitutionalIssue[]>([]);
  const [policyMonitoringItems, setPolicyMonitoringItems] = useState<PolicyMonitoringItem[]>([]);

  // Auth State Listener
  useEffect(() => {
    if (!firebaseReady) {
      setIsAuthLoading(false);
      setIsDataLoading(false);

      // Production must never silently fall back to simulated institutional data.
      // Demo mode remains available only for local development/preview workflows.
      setIsDemoMode(!productionBuild);
      if (productionBuild) {
        setCurrentUser(null);
        setAllUsers([]);
        setProjects([]);
        setDocuments([]);
        setKnowledgeItems([]);
        setResearchItems([]);
        setReports([]);
        setDatasets([]);
        setNotifications([]);
        setAuditLogs([]);
        setEvidenceItems([]);
        setInstitutionalIssues([]);
        setPolicyMonitoringItems([]);
        console.error(
          '[EAI] Firebase is unavailable in production. Demo mode is disabled; verify the deployed Firebase configuration.'
        );
      }
      return;
    }

    const unsub = subscribeToAuthState(
      (userProfile) => {
        setIsAuthLoading(false);
        if (userProfile) {
          setCurrentUser(userProfile);
          setIsDemoMode(false);
        } else {
          // Unauthenticated Firebase state: currentUser is null, app remains in Firebase Mode awaiting sign-in
          setCurrentUser(null);
          setIsDemoMode(false);
        }
      },
      (error) => {
        console.error('[EAI Store] Auth subscription error:', error);
        setIsAuthLoading(false);
        setCurrentUser(null);
        setIsDemoMode(false);
      }
    );

    return () => unsub();
  }, [firebaseReady]);

  // Firestore Real-Time Subscriptions when authenticated with Firebase
  useEffect(() => {
    if (!firebaseReady || isDemoMode || !db || !auth?.currentUser) {
      setIsDataLoading(false);
      return;
    }

    setIsDataLoading(true);
    const unsubs: (() => void)[] = [];

    const currentUserId = auth?.currentUser?.uid || currentUser?.id;
    const isElevated = currentUser?.role === 'administrator' || currentUser?.role === 'supervisor';

    // 1. Users collection
    try {
      const unsubUsers = onSnapshot(
        collection(db, 'users'),
        (snapshot) => {
          const list: UserProfile[] = snapshot.docs.map((d) => {
            const data = d.data();
            const role = (data.role as UserRole) || 'staff';
            return {
              id: d.id,
              name: data.name || 'Institutional Staff',
              title: data.title || '',
              email: data.email || '',
              role,
              department: data.department || '',
              organization: data.organization || 'Educate Africa Institute (EAI) - Ghana',
              orcid: data.orcid || '',
              avatarUrl: data.avatarUrl || undefined,
              permissions: getPermissionsForRole(role),
            };
          });
          if (list.length > 0) {
            setAllUsers(list);
          }
        },
        (error) => {
          console.warn('[EAI Firestore] users subscription note:', error.message);
        }
      );
      unsubs.push(unsubUsers);
    } catch (e) {
      console.error(e);
    }

    // 2. Projects collection
    try {
      const unsubProjects = onSnapshot(
        collection(db, 'projects'),
        (snapshot) => {
          const list: ProjectItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProjectItem, 'id'>),
          }));
          setProjects(list);
          setIsDataLoading(false);
        },
        (error) => {
          console.warn('[EAI Firestore] projects query notice:', error.message);
          setIsDataLoading(false);
        }
      );
      unsubs.push(unsubProjects);
    } catch (e) {
      console.error(e);
    }

    // 3. Documents collection (Privacy Hardening: isolate Restricted docs)
    try {
      const unsubDocs = onSnapshot(
        collection(db, 'documents'),
        (snapshot) => {
          const list: DocumentItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DocumentItem, 'id'>),
          }));
          const authorized = list.filter((doc) => {
            if (doc.accessLevel === 'Restricted') {
              return isElevated || (currentUserId && doc.ownerId === currentUserId);
            }
            return true;
          });
          setDocuments(authorized);
        },
        (error) => {
          console.warn('[EAI Firestore] documents query notice:', error.message);
        }
      );
      unsubs.push(unsubDocs);
    } catch (e) {
      console.error(e);
    }

    // 4. Knowledge collection
    try {
      const unsubKnowledge = onSnapshot(
        collection(db, 'knowledge'),
        (snapshot) => {
          const list: KnowledgeItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<KnowledgeItem, 'id'>),
          }));
          setKnowledgeItems(list);
        },
        (error) => {
          console.warn('[EAI Firestore] knowledge query notice:', error.message);
        }
      );
      unsubs.push(unsubKnowledge);
    } catch (e) {
      console.error(e);
    }

    // 5. Research collection (Privacy Hardening: isolate private drafts)
    try {
      const unsubResearch = onSnapshot(
        collection(db, 'research'),
        (snapshot) => {
          const list: ResearchItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ResearchItem, 'id'>),
          }));
          const authorized = list.filter((r) => {
            if (r.status === 'draft') {
              return isElevated || (currentUserId && r.authorId === currentUserId);
            }
            return true;
          });
          setResearchItems(authorized);
        },
        (error) => {
          console.warn('[EAI Firestore] research query notice:', error.message);
        }
      );
      unsubs.push(unsubResearch);
    } catch (e) {
      console.error(e);
    }

    // 6. Reports collection (Privacy Hardening: isolate private draft reports)
    try {
      const unsubReports = onSnapshot(
        collection(db, 'reports'),
        (snapshot) => {
          const list: ReportItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ReportItem, 'id'>),
          }));
          const authorized = list.filter((rep) => {
            if (rep.status === 'draft') {
              return isElevated || (currentUserId && rep.authorId === currentUserId);
            }
            return true;
          });
          setReports(authorized);
        },
        (error) => {
          console.warn('[EAI Firestore] reports query notice:', error.message);
        }
      );
      unsubs.push(unsubReports);
    } catch (e) {
      console.error(e);
    }

    // 7. Datasets collection
    try {
      const unsubDatasets = onSnapshot(
        collection(db, 'datasets'),
        (snapshot) => {
          const list: DatasetItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DatasetItem, 'id'>),
          }));
          setDatasets(list);
        },
        (error) => {
          console.warn('[EAI Firestore] datasets query notice:', error.message);
        }
      );
      unsubs.push(unsubDatasets);
    } catch (e) {
      console.error(e);
    }

    // 8. Notifications collection (Privacy Hardening: isolate user communications)
    try {
      const unsubNotifs = onSnapshot(
        collection(db, 'notifications'),
        (snapshot) => {
          const list: NotificationItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<NotificationItem, 'id'>),
          }));
          const authorized = list.filter((n) => {
            if (!n.userId || n.userId === 'all') return true;
            return isElevated || (currentUserId && (n.userId === currentUserId || n.userId === currentUser?.email));
          });
          setNotifications(authorized);
        },
        (error) => {
          console.warn('[EAI Firestore] notifications query notice:', error.message);
        }
      );
      unsubs.push(unsubNotifs);
    } catch (e) {
      console.error(e);
    }

    // 9. Evidence collection
    try {
      const unsubEvidence = onSnapshot(
        collection(db, 'evidence'),
        (snapshot) => {
          const list: EvidenceItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<EvidenceItem, 'id'>),
          }));
          setEvidenceItems(list);
        },
        (error) => {
          console.warn('[EAI Firestore] evidence query notice:', error.message);
        }
      );
      unsubs.push(unsubEvidence);
    } catch (e) {
      console.error(e);
    }

    // 10. Institutional Issues collection
    try {
      const unsubIssues = onSnapshot(
        collection(db, 'institutional_issues'),
        (snapshot) => {
          const list: InstitutionalIssue[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InstitutionalIssue, 'id'>),
          }));
          setInstitutionalIssues(list);
        },
        (error) => {
          console.warn('[EAI Firestore] institutional_issues query notice:', error.message);
        }
      );
      unsubs.push(unsubIssues);
    } catch (e) {
      console.error(e);
    }

    // 11. Policy Monitoring collection
    try {
      const unsubPolicy = onSnapshot(
        collection(db, 'policy_monitoring'),
        (snapshot) => {
          const list: PolicyMonitoringItem[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PolicyMonitoringItem, 'id'>),
          }));
          setPolicyMonitoringItems(list);
        },
        (error) => {
          console.warn('[EAI Firestore] policy_monitoring query notice:', error.message);
        }
      );
      unsubs.push(unsubPolicy);
    } catch (e) {
      console.error(e);
    }

    // 10. Audit Logs collection (read if administrator or supervisor)
    if (currentUser?.role === 'administrator' || currentUser?.role === 'supervisor') {
      try {
        const auditQuery = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(100));
        const unsubAudit = onSnapshot(
          auditQuery,
          (snapshot) => {
            const list: AuditLogEntry[] = snapshot.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<AuditLogEntry, 'id'>),
            }));
            setAuditLogs(list);
          },
          (error) => {
            console.warn('[EAI Firestore] audit_logs query notice:', error.message);
          }
        );
        unsubs.push(unsubAudit);
      } catch (e) {
        console.error(e);
      }
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [firebaseReady, isDemoMode, currentUser?.role, currentUser?.id, currentUser?.email]);

  // Append-only Audit Log recorder
  const addAuditLog = useCallback(
    async (action: string, details: string) => {
      const entry: AuditLogEntry = {
        id: 'aud-' + Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
        actorName: currentUser?.name || 'Unauthenticated User',
        actorEmail: currentUser?.email || 'anonymous@educateafricainstitute.org',
        actorRole: currentUser?.role || 'staff',
        action,
        details,
      };

      // Always update local state
      setAuditLogs((prev) => [entry, ...prev.slice(0, 99)]);

      // If live Firebase is configured and user is authenticated, append to Firestore
      if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
        try {
          await addDoc(collection(db, 'audit_logs'), cleanData(entry));
        } catch (err) {
          console.warn('[EAI Firestore] Failed to write audit log to cloud:', err);
        }
      }
    },
    [currentUser, firebaseReady, isDemoMode]
  );

  // User & Persona Controls
  const switchUser = (role: UserRole) => {
    if (productionBuild || (firebaseReady && !isDemoMode)) {
      console.warn('Switching demo roles is disabled in production and live Firebase mode.');
      return;
    }
    // In Demo Mode: Instant Persona switcher
    const match = INSTITUTIONAL_DEMO_PROFILES.find((u) => u.role === role) || {
      ...(currentUser || INSTITUTIONAL_DEMO_PROFILES[0]),
      role,
      permissions: getPermissionsForRole(role),
    };
    setCurrentUser(match);
    saveStoredDemoAuth(match);
    setIsDemoMode(true);
    addAuditLog('User Role Switched', `Active session shifted to ${match.name} (${match.role})`);
  };

  const loginCustomUser = (email: string, name?: string, role: UserRole = 'researcher') => {
    if (productionBuild || (firebaseReady && !isDemoMode)) {
      console.warn('Custom local login is disabled in production and live Firebase mode.');
      return;
    }
    const newUser: UserProfile = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      name: name || email.split('@')[0],
      title: 'Visiting Research Fellow',
      email,
      role,
      department: 'Directorate of Research & Innovation',
      organization: 'Educate Africa Institute (EAI) - Ghana',
      permissions: getPermissionsForRole(role),
    };
    setCurrentUser(newUser);
    saveStoredDemoAuth(newUser);
    setIsDemoMode(true);
    addAuditLog('User Signed In (Demo)', `Authenticated ${email} as ${role}`);
  };

  const logout = async () => {
    // Data Privacy Hardening: Wipe in-memory state on session termination
    setProjects([]);
    setDocuments([]);
    setResearchItems([]);
    setReports([]);
    setDatasets([]);
    setEvidenceItems([]);
    setInstitutionalIssues([]);
    setPolicyMonitoringItems([]);
    setNotifications([]);
    setAuditLogs([]);

    if (typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.clear();
      } catch (e) {
        // Ignore quota/security error in restricted iframe environments
      }
    }

    if (firebaseReady) {
      try {
        await signOutUser();
      } catch (err) {
        console.error('[EAI Store] Error during signOut:', err);
      }
    }

    setCurrentUser(null);
    setIsDemoMode(false);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem('eai_authenticated_user_v3');
      } catch (e) {}
    }
    addAuditLog('User Signed Out', 'Institutional session terminated by user.');
  };

  const updateProfile = async (updated: Partial<UserProfile>) => {
    if (!currentUser) return;
    const next = { ...currentUser, ...updated };
    setCurrentUser(next);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), cleanData(updated));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
      }
    } else {
      saveStoredDemoAuth(next);
    }
    addAuditLog('Profile Updated', 'User adjusted profile information.');
  };

  // Projects Mutations
  const addProject = async (project: Omit<ProjectItem, 'id' | 'activity'>) => {
    const newId = 'prj-' + Math.random().toString(36).substring(2, 9);
    const leadId = project.leadInvestigatorId || auth?.currentUser?.uid || currentUser?.id || 'usr-default';
    const teamMemberIds = project.teamMemberIds && project.teamMemberIds.length > 0
      ? project.teamMemberIds
      : [leadId];
    const newPrj: ProjectItem = {
      ...project,
      id: newId,
      leadInvestigatorId: leadId,
      teamMemberIds,
      activity: [
        {
          id: 'act-' + Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          user: currentUser?.name || 'Policy Investigator',
          description: `Project chartered under Pillar: ${project.strategicPillar || 'Unassigned'}`,
        },
      ],
    };

    setProjects((prev) => [newPrj, ...prev]);
    addAuditLog(
      'Project Created',
      `Chartered project "${project.name}" [Pillar: ${project.strategicPillar || 'General'}, Type: ${project.projectType || 'Project'}]`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'projects', newId), cleanData(newPrj));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `projects/${newId}`);
      }
    }
    return newPrj;
  };

  const updateProject = async (id: string, updates: Partial<ProjectItem>) => {
    const existing = projects.find((p) => p.id === id);

    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));

    // Granular Audit Logging per NGO and institutional requirements
    if (updates.strategicPillar && existing && existing.strategicPillar !== updates.strategicPillar) {
      addAuditLog(
        'Strategic Pillar Changed',
        `Project "${existing.name}" reassigned from "${existing.strategicPillar || 'None'}" to "${updates.strategicPillar}"`
      );
    }
    if (updates.status && existing && existing.status !== updates.status) {
      addAuditLog(
        'Project Status Changed',
        `Project "${existing.name}" status updated to "${updates.status}"`
      );
    }
    if (updates.publicAdvocacyStatus && existing && existing.publicAdvocacyStatus !== updates.publicAdvocacyStatus) {
      addAuditLog(
        'Advocacy Status Changed',
        `Project "${existing.name}" advocacy status transitioned to "${updates.publicAdvocacyStatus}"`
      );
    }
    if (updates.impactMilestones && existing && JSON.stringify(existing.impactMilestones) !== JSON.stringify(updates.impactMilestones)) {
      addAuditLog(
        'Milestone Updated',
        `Impact milestone track updated for project "${existing?.name || id}" (${updates.impactMilestones.length} milestones logged)`
      );
    }

    addAuditLog('Project Updated', `Modified parameters for project: "${existing?.name || id}"`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'projects', id), cleanData(updates));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `projects/${id}`);
      }
    }
  };

  const deleteProject = async (id: string) => {
    const existing = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    addAuditLog('Project Deleted', `Removed project "${existing?.name || id}"`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
      }
    }
  };

  // Documents Mutations
  const addDocument = async (document: Omit<DocumentItem, 'id' | 'dateAdded'>) => {
    const newId = 'doc-' + Math.random().toString(36).substring(2, 9);
    const newDoc: DocumentItem = {
      ...document,
      id: newId,
      ownerId: auth?.currentUser?.uid || currentUser?.id || 'usr-default',
      owner: document.owner || currentUser?.name || 'Research Investigator',
      dateAdded: new Date().toISOString().split('T')[0],
    };

    setDocuments((prev) => [newDoc, ...prev]);
    addAuditLog('Document Uploaded', `Uploaded document: "${document.name}"`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'documents', newId), cleanData(newDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `documents/${newId}`);
      }
    }
    return newDoc;
  };

  const deleteDocument = async (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('Document Removed', `Deleted document ID ${id}`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'documents', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `documents/${id}`);
      }
    }
  };

  const updateDocument = async (id: string, updates: Partial<DocumentItem>) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'documents', id), cleanData(updates));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `documents/${id}`);
      }
    }
  };

  // Knowledge Mutations
  const addKnowledgeItem = async (
    item: Omit<KnowledgeItem, 'id' | 'code'> & { id?: string; code?: string }
  ) => {
    const newId = item.id || 'kno-' + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();
    const newItem: KnowledgeItem = {
      ...item,
      id: newId,
      code: item.code || `EAI-KNO-${(knowledgeItems.length + 1).toString().padStart(3, '0')}`,
      status: item.status || 'Draft',
      createdAt: item.createdAt || now,
      updatedAt: now,
      createdBy: item.createdBy || currentUser?.name || 'Institutional Contributor',
      createdById: item.createdById || auth?.currentUser?.uid || currentUser?.id || 'usr-default',
    };

    setKnowledgeItems((prev) => [newItem, ...prev]);
    addAuditLog(
      'Knowledge Created',
      `Indexed knowledge record: "${item.title}" [${newItem.code}] with status ${newItem.status}`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'knowledge', newId), cleanData(newItem));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `knowledge/${newId}`);
      }
    }
    return newItem;
  };

  const updateKnowledgeItem = async (id: string, updates: Partial<KnowledgeItem>) => {
    const existing = knowledgeItems.find((k) => k.id === id);
    const now = new Date().toISOString();
    const updatedPayload = {
      ...updates,
      updatedAt: now,
    };

    setKnowledgeItems((prev) =>
      prev.map((k) => (k.id === id ? { ...k, ...updatedPayload } : k))
    );

    // Contextual Audit Logging based on institutional lifecycle state transitions
    if (existing) {
      if (updates.status && updates.status !== existing.status) {
        const oldStatus = existing.status || 'Draft';
        const newStatus = updates.status;

        if (newStatus === 'Verified') {
          addAuditLog(
            'Knowledge Verified',
            `Institutionally verified evidence record: "${existing.title}" [${existing.code}] by ${updates.verifiedBy || currentUser?.name || 'Authorized Supervisor'}`
          );
        } else if (newStatus === 'Archived') {
          addAuditLog(
            'Knowledge Archived',
            `Archived knowledge record: "${existing.title}" [${existing.code}]`
          );
        } else if (newStatus === 'Under Review') {
          addAuditLog(
            'Knowledge Submitted for Review',
            `Submitted knowledge record: "${existing.title}" [${existing.code}] for institutional review`
          );
        } else if (oldStatus === 'Verified') {
          addAuditLog(
            'Knowledge Verification Changed',
            `Verification status revoked or altered from Verified to ${newStatus} for: "${existing.title}" [${existing.code}]`
          );
        } else if (oldStatus === 'Archived') {
          addAuditLog(
            'Knowledge Restored',
            `Restored archived knowledge record to ${newStatus}: "${existing.title}" [${existing.code}]`
          );
        } else {
          addAuditLog(
            'Knowledge Updated',
            `Updated status of "${existing.title}" to ${newStatus}`
          );
        }
      } else {
        addAuditLog(
          'Knowledge Updated',
          `Updated metadata and evidence for record: "${existing.title}" [${existing.code}]`
        );
      }
    } else {
      addAuditLog('Knowledge Updated', `Updated knowledge record ID ${id}`);
    }

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'knowledge', id), cleanData(updatedPayload));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `knowledge/${id}`);
      }
    }
  };

  const deleteKnowledgeItem = async (id: string) => {
    const existing = knowledgeItems.find((k) => k.id === id);
    setKnowledgeItems((prev) => prev.filter((k) => k.id !== id));
    addAuditLog(
      'Knowledge Deleted',
      `Permanently deleted knowledge record: "${existing?.title || id}"`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'knowledge', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `knowledge/${id}`);
      }
    }
  };

  // Research Mutations
  const saveResearchItem = async (
    item: Omit<ResearchItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => {
    const now = new Date().toISOString();
    if (item.id && researchItems.some((r) => r.id === item.id)) {
      const updatedItem = {
        ...item,
        updatedAt: now,
        authorId: item.authorId || auth?.currentUser?.uid || currentUser?.id || 'usr-default',
      };
      setResearchItems((prev) =>
        prev.map((r) => (r.id === item.id ? ({ ...r, ...updatedItem } as ResearchItem) : r))
      );
      addAuditLog('Research Updated', `Updated research workspace: "${item.title}"`);

      if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
        try {
          await updateDoc(doc(db, 'research', item.id), cleanData(updatedItem));
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `research/${item.id}`);
        }
      }
      return item.id;
    } else {
      const newId = item.id || 'res-' + Math.random().toString(36).substring(2, 9);
      const newItem: ResearchItem = {
        ...item,
        id: newId,
        authorId: item.authorId || auth?.currentUser?.uid || currentUser?.id || 'usr-default',
        authorName: item.authorName || currentUser?.name || 'Research Fellow',
        createdAt: now,
        updatedAt: now,
      };
      setResearchItems((prev) => [newItem, ...prev]);
      addAuditLog('Research Saved', `Saved new research dossier: "${item.title}"`);

      if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
        try {
          await setDoc(doc(db, 'research', newId), cleanData(newItem));
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `research/${newId}`);
        }
      }
      return newId;
    }
  };

  const deleteResearchItem = async (id: string) => {
    setResearchItems((prev) => prev.filter((r) => r.id !== id));
    addAuditLog('Research Deleted', `Removed research item ID ${id}`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'research', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `research/${id}`);
      }
    }
  };

  // Reports Mutations
  const addReport = async (report: Omit<ReportItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newId = 'rep-' + Math.random().toString(36).substring(2, 9);
    const isAdvocacy = [
      'Legislative Petition',
      'Ministerial Memorandum',
      'Community Briefing',
      'Policy Position Paper',
    ].includes(report.type);

    const newRep: ReportItem = {
      ...report,
      id: newId,
      authorId: auth?.currentUser?.uid || currentUser?.id || 'usr-default',
      author: report.author || currentUser?.name || 'Research Fellow',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      institutionalPositionStatus:
        report.institutionalPositionStatus ||
        (isAdvocacy ? 'Draft / Working Document' : undefined),
    };

    setReports((prev) => [newRep, ...prev]);

    if (isAdvocacy) {
      addAuditLog(
        'Advocacy Report Created',
        `Created advocacy document: "${report.title}" [${report.type}] aligned to ${report.strategicPillar || 'Policy Reform & Advocacy'}`
      );
    } else {
      addAuditLog('Report Created', `Generated report: "${report.title}" [${report.type}]`);
    }

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'reports', newId), cleanData(newRep));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reports/${newId}`);
      }
    }
    return newRep;
  };

  const updateReport = async (id: string, updates: Partial<ReportItem>) => {
    const existing = reports.find((r) => r.id === id);
    const updatedWithTime = { ...updates, updatedAt: new Date().toISOString() };
    const isAdvocacy = [
      'Legislative Petition',
      'Ministerial Memorandum',
      'Community Briefing',
      'Policy Position Paper',
    ].includes(updates.type || existing?.type || '');

    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, ...updatedWithTime } : r)));

    if (
      updates.institutionalPositionStatus &&
      updates.institutionalPositionStatus !== existing?.institutionalPositionStatus
    ) {
      if (updates.institutionalPositionStatus === 'Approved Institutional Position') {
        addAuditLog(
          'Institutional Position Approved',
          `Approved institutional position for: "${existing?.title || id}" by ${currentUser?.name || 'Directorate'}`
        );
      } else {
        addAuditLog(
          'Institutional Position Status Changed',
          `Changed institutional position status to "${updates.institutionalPositionStatus}" for: "${existing?.title || id}"`
        );
      }
    } else if (updates.status && updates.status !== existing?.status) {
      addAuditLog(
        isAdvocacy ? 'Advocacy Report Updated' : 'Report Status Changed',
        `Updated status to ${updates.status} for report: "${existing?.title || id}"`
      );
    } else {
      addAuditLog(
        isAdvocacy ? 'Advocacy Report Updated' : 'Report Updated',
        `Updated ${isAdvocacy ? 'advocacy document' : 'report'}: "${existing?.title || id}"`
      );
    }

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'reports', id), cleanData(updatedWithTime));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${id}`);
      }
    }
  };

  const deleteReport = async (id: string) => {
    const existing = reports.find((r) => r.id === id);
    const isAdvocacy = [
      'Legislative Petition',
      'Ministerial Memorandum',
      'Community Briefing',
      'Policy Position Paper',
    ].includes(existing?.type || '');

    setReports((prev) => prev.filter((r) => r.id !== id));
    addAuditLog(
      'Report Deleted',
      `Permanently removed ${isAdvocacy ? 'advocacy document' : 'report'}: "${existing?.title || id}" [${existing?.type || 'Report'}]`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'reports', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `reports/${id}`);
      }
    }
  };

  // Datasets Mutations
  const addDataset = async (dataset: DatasetItem) => {
    const dsWithUploader = {
      ...dataset,
      uploadedById: auth?.currentUser?.uid || currentUser?.id || 'usr-default',
      uploadedBy: dataset.uploadedBy || currentUser?.name || 'Data Analyst',
    };
    setDatasets((prev) => [dsWithUploader, ...prev]);
    addAuditLog('Dataset Uploaded', `Ingested dataset: "${dataset.name}" (${dataset.rowCount} rows)`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'datasets', dsWithUploader.id), cleanData(dsWithUploader));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `datasets/${dsWithUploader.id}`);
      }
    }
  };

  const addDatasetInterpretation = async (datasetId: string, queryText: string, interpretation: string) => {
    const entry = { query: queryText, interpretation, timestamp: new Date().toISOString() };
    let updatedInterpretations: { query: string; interpretation: string; timestamp: string }[] = [];

    setDatasets((prev) =>
      prev.map((ds) => {
        if (ds.id === datasetId) {
          updatedInterpretations = [...(ds.aiInterpretations || []), entry];
          return {
            ...ds,
            aiInterpretations: updatedInterpretations,
          };
        }
        return ds;
      })
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'datasets', datasetId), {
          aiInterpretations: updatedInterpretations,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `datasets/${datasetId}`);
      }
    }
  };

  const deleteDataset = async (id: string) => {
    setDatasets((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('Dataset Removed', `Deleted dataset ID ${id}`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'datasets', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `datasets/${id}`);
      }
    }
  };

  // Notifications Mutations
  const markNotificationAsRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'notifications', id), { read: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
      }
    }
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      for (const n of notifications) {
        if (!n.read) {
          try {
            await updateDoc(doc(db, 'notifications', n.id), { read: true });
          } catch (e) {
            console.warn(e);
          }
        }
      }
    }
  };

  const clearNotifications = async () => {
    setNotifications([]);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      for (const n of notifications) {
        try {
          await deleteDoc(doc(db, 'notifications', n.id));
        } catch (e) {
          console.warn(e);
        }
      }
    }
  };

  // EAI Phase 2 - Step 4: Evidence Foundation Mutations
  const addEvidenceItem = async (
    item: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<EvidenceItem> => {
    const now = new Date().toISOString();
    const id = 'evi-' + Math.random().toString(36).substring(2, 9);
    const newItem: EvidenceItem = {
      ...item,
      id,
      createdAt: now,
      updatedAt: now,
      createdById: currentUser?.id,
      createdByName: currentUser?.name,
    };

    setEvidenceItems((prev) => [newItem, ...prev]);
    addAuditLog(
      'Evidence Created',
      `Registered evidence: "${newItem.title}" from ${newItem.sourceType} ("${newItem.sourceTitle}")`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'evidence', id), cleanData(newItem));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `evidence/${id}`);
      }
    }
    return newItem;
  };

  const updateEvidenceItem = async (id: string, updates: Partial<EvidenceItem>): Promise<void> => {
    const now = new Date().toISOString();
    const updatedFields = { ...updates, updatedAt: now };

    setEvidenceItems((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updatedFields } : e))
    );
    addAuditLog('Evidence Updated', `Updated evidence record ID ${id}`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'evidence', id), cleanData(updatedFields));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `evidence/${id}`);
      }
    }
  };

  const verifyEvidenceItem = async (
    id: string,
    verifiedBy: string,
    status: EvidenceStatus = 'Verified'
  ): Promise<void> => {
    const now = new Date().toISOString();
    const updates: Partial<EvidenceItem> = {
      evidenceStatus: status,
      verifiedBy,
      verifiedAt: now,
      updatedAt: now,
    };

    setEvidenceItems((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
    addAuditLog(
      status === 'Verified' ? 'Evidence Verified' : 'Evidence Superseded',
      `Evidence ID ${id} status certified as ${status} by ${verifiedBy}`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'evidence', id), cleanData(updates));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `evidence/${id}`);
      }
    }
  };

  const deleteEvidenceItem = async (id: string): Promise<void> => {
    setEvidenceItems((prev) => prev.filter((e) => e.id !== id));
    addAuditLog('Evidence Removed', `Deleted evidence record ID ${id}`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'evidence', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `evidence/${id}`);
      }
    }
  };

  // Phase 2 Step 5: Institutional Issues & Decision Support Actions
  const addInstitutionalIssue = async (
    issue: Omit<InstitutionalIssue, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<InstitutionalIssue> => {
    const now = new Date().toISOString();
    const id = 'iss-' + Math.random().toString(36).substring(2, 9);
    const newIssue: InstitutionalIssue = {
      ...issue,
      id,
      createdAt: now,
      updatedAt: now,
      createdById: currentUser?.id,
      createdByName: currentUser?.name,
    };

    setInstitutionalIssues((prev) => [newIssue, ...prev]);
    addAuditLog(
      'Institutional Issue Created',
      `Registered issue: "${newIssue.title}" (${newIssue.strategicPillar} / ${newIssue.status})`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'institutional_issues', id), cleanData(newIssue));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `institutional_issues/${id}`);
      }
    }
    return newIssue;
  };

  const updateInstitutionalIssue = async (
    id: string,
    updates: Partial<InstitutionalIssue>
  ): Promise<void> => {
    const now = new Date().toISOString();
    const updatedFields = { ...updates, updatedAt: now };

    setInstitutionalIssues((prev) =>
      prev.map((iss) => (iss.id === id ? { ...iss, ...updatedFields } : iss))
    );

    if (updates.status) {
      addAuditLog(
        'Institutional Issue Status Changed',
        `Issue ID ${id} status updated to: ${updates.status}`
      );
    } else {
      addAuditLog(
        'Institutional Issue Updated',
        `Updated institutional issue ID ${id} details`
      );
    }

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'institutional_issues', id), cleanData(updatedFields));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `institutional_issues/${id}`);
      }
    }
  };

  const linkEntityToIssue = async (
    issueId: string,
    entityType: 'project' | 'research' | 'evidence' | 'report' | 'knowledge' | 'document' | 'dataset',
    entityId: string
  ): Promise<void> => {
    const target = institutionalIssues.find((i) => i.id === issueId);
    if (!target) return;

    const updates: Partial<InstitutionalIssue> = {};
    if (entityType === 'project' && !target.relatedProjectIds.includes(entityId)) {
      updates.relatedProjectIds = [...target.relatedProjectIds, entityId];
    } else if (entityType === 'research' && !target.relatedResearchIds.includes(entityId)) {
      updates.relatedResearchIds = [...target.relatedResearchIds, entityId];
    } else if (entityType === 'evidence' && !target.relatedEvidenceIds.includes(entityId)) {
      updates.relatedEvidenceIds = [...target.relatedEvidenceIds, entityId];
    } else if (entityType === 'report' && !target.relatedReportIds.includes(entityId)) {
      updates.relatedReportIds = [...target.relatedReportIds, entityId];
    } else if (entityType === 'knowledge' && !target.relatedKnowledgeIds.includes(entityId)) {
      updates.relatedKnowledgeIds = [...target.relatedKnowledgeIds, entityId];
    } else if (entityType === 'document') {
      const docs = target.relatedDocumentIds || [];
      if (!docs.includes(entityId)) updates.relatedDocumentIds = [...docs, entityId];
    } else if (entityType === 'dataset') {
      const dsets = target.relatedDatasetIds || [];
      if (!dsets.includes(entityId)) updates.relatedDatasetIds = [...dsets, entityId];
    }

    if (Object.keys(updates).length > 0) {
      await updateInstitutionalIssue(issueId, updates);
      addAuditLog(
        'Institutional Relationship Added',
        `Linked ${entityType} ${entityId} to institutional issue ${issueId}`
      );
    }
  };

  const unlinkEntityFromIssue = async (
    issueId: string,
    entityType: string,
    entityId: string
  ): Promise<void> => {
    const target = institutionalIssues.find((i) => i.id === issueId);
    if (!target) return;

    const updates: Partial<InstitutionalIssue> = {};
    if (entityType === 'project') {
      updates.relatedProjectIds = target.relatedProjectIds.filter((id) => id !== entityId);
    } else if (entityType === 'research') {
      updates.relatedResearchIds = target.relatedResearchIds.filter((id) => id !== entityId);
    } else if (entityType === 'evidence') {
      updates.relatedEvidenceIds = target.relatedEvidenceIds.filter((id) => id !== entityId);
    } else if (entityType === 'report') {
      updates.relatedReportIds = target.relatedReportIds.filter((id) => id !== entityId);
    } else if (entityType === 'knowledge') {
      updates.relatedKnowledgeIds = target.relatedKnowledgeIds.filter((id) => id !== entityId);
    } else if (entityType === 'document') {
      updates.relatedDocumentIds = (target.relatedDocumentIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'dataset') {
      updates.relatedDatasetIds = (target.relatedDatasetIds || []).filter((id) => id !== entityId);
    }

    await updateInstitutionalIssue(issueId, updates);
    addAuditLog(
      'Institutional Relationship Removed',
      `Unlinked ${entityType} ${entityId} from institutional issue ${issueId}`
    );
  };

  const deleteInstitutionalIssue = async (id: string): Promise<void> => {
    setInstitutionalIssues((prev) => prev.filter((i) => i.id !== id));
    addAuditLog('Institutional Issue Removed', `Deleted institutional issue ID ${id}`);

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'institutional_issues', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `institutional_issues/${id}`);
      }
    }
  };

  const saveIntelligenceBrief = async (
    issueId: string,
    brief: InstitutionalIntelligenceBrief
  ): Promise<void> => {
    await updateInstitutionalIssue(issueId, { latestBrief: brief });
    addAuditLog(
      'Intelligence Brief Generated',
      `Generated Institutional Intelligence Brief for issue ID ${issueId} ("${brief.issueTitle}")`
    );
  };

  // Phase 2 Step 6: Institutional Research & Policy Monitoring Actions
  const dispatchPolicyMonitoringNotification = useCallback(
    async (
      title: string,
      message: string,
      category: NotificationCategory = 'research'
    ) => {
      // Prevent duplicate notifications by checking existing notifications
      const isDuplicate = notifications.some(
        (n) => n.title === title && n.message === message
      );
      if (isDuplicate) return;

      const notifId = 'ntf-' + Math.random().toString(36).substring(2, 9);
      const newNotif: NotificationItem & { userId?: string } = {
        id: notifId,
        title,
        message,
        category,
        timestamp: new Date().toISOString(),
        read: false,
        linkTab: 'policy-monitoring',
        userId: 'all',
      };

      setNotifications((prev) => {
        if (prev.some((n) => n.title === title && n.message === message)) {
          return prev;
        }
        return [newNotif, ...prev];
      });

      if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
        try {
          await setDoc(doc(db, 'notifications', notifId), cleanData(newNotif));
        } catch (err) {
          console.warn('[EAI Firestore] Failed to write policy notification:', err);
        }
      }
    },
    [notifications, firebaseReady, isDemoMode]
  );

  const checkEffectiveDateApproaching = (dateStr?: string): boolean => {
    if (!dateStr) return false;
    const targetTime = new Date(dateStr).getTime();
    if (isNaN(targetTime)) return false;
    const nowTime = Date.now();
    const diffDays = (targetTime - nowTime) / (1000 * 60 * 60 * 24);
    return diffDays >= -1 && diffDays <= 14;
  };

  const addPolicyMonitoringItem = async (
    item: Omit<PolicyMonitoringItem, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<PolicyMonitoringItem> => {
    const now = new Date().toISOString();
    const id = 'pol-' + Math.random().toString(36).substring(2, 9);
    const safeStatus: PolicyMonitoringStatus =
      currentUser?.role === 'staff' ? 'Draft' : item.status || 'Draft';

    const newItem: PolicyMonitoringItem = {
      ...item,
      id,
      status: safeStatus,
      keyDevelopments: item.keyDevelopments || [],
      relatedIssueIds: item.relatedIssueIds || [],
      relatedResearchIds: item.relatedResearchIds || [],
      relatedEvidenceIds: item.relatedEvidenceIds || [],
      relatedProjectIds: item.relatedProjectIds || [],
      relatedReportIds: item.relatedReportIds || [],
      relatedKnowledgeIds: item.relatedKnowledgeIds || [],
      relatedDocumentIds: item.relatedDocumentIds || [],
      relatedDatasetIds: item.relatedDatasetIds || [],
      createdById: auth?.currentUser?.uid || currentUser?.id,
      createdByName: currentUser?.name || 'Institutional Officer',
      createdAt: now,
      updatedAt: now,
    };

    setPolicyMonitoringItems((prev) => [newItem, ...prev]);
    addAuditLog(
      'Policy Monitoring Created',
      `Registered policy monitoring record: "${newItem.title}" [${newItem.monitoringType} • ${newItem.strategicPillar} • ${newItem.status}]`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'policy_monitoring', id), cleanData(newItem));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `policy_monitoring/${id}`);
      }
    }

    // Deterministic event-driven notifications:
    // 1. High/Critical monitoring item created
    if (newItem.priority === 'High' || newItem.priority === 'Critical') {
      await dispatchPolicyMonitoringNotification(
        `${newItem.priority} Priority Policy Registered`,
        `"${newItem.title}" (${newItem.strategicPillar}) was registered with ${newItem.priority} priority for monitoring.`,
        'research'
      );
    }

    // 2. Evidence gap requiring review on active/high-priority item
    if (
      (newItem.status === 'Active Monitoring' ||
        newItem.priority === 'High' ||
        newItem.priority === 'Critical') &&
      (!newItem.relatedEvidenceIds || newItem.relatedEvidenceIds.length === 0)
    ) {
      await dispatchPolicyMonitoringNotification(
        'Policy Monitoring Evidence Gap Alert',
        `Monitored policy "${newItem.title}" has no linked empirical evidence records and requires evidence review.`,
        'research'
      );
    }

    // 3. Effective date approaching
    if (checkEffectiveDateApproaching(newItem.effectiveOrObservedDate)) {
      await dispatchPolicyMonitoringNotification(
        'Policy Effective Date Approaching',
        `Monitored policy "${newItem.title}" has an effective/observed date of ${newItem.effectiveOrObservedDate}.`,
        'system'
      );
    }

    return newItem;
  };

  const updatePolicyMonitoringItem = async (
    id: string,
    updates: Partial<PolicyMonitoringItem>
  ): Promise<void> => {
    const existing = policyMonitoringItems.find((p) => p.id === id);
    const now = new Date().toISOString();
    const updatedFields: Partial<PolicyMonitoringItem> = {
      ...updates,
      updatedAt: now,
    };

    setPolicyMonitoringItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p))
    );

    if (updates.status && existing && updates.status !== existing.status) {
      addAuditLog(
        'Policy Monitoring Status Changed',
        `Policy monitoring record "${existing.title}" (${id}) status changed from "${existing.status}" to "${updates.status}"`
      );
    } else {
      addAuditLog(
        'Policy Monitoring Updated',
        `Updated policy monitoring record "${existing?.title || id}"`
      );
    }

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'policy_monitoring', id), cleanData(updatedFields));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `policy_monitoring/${id}`);
      }
    }

    // Deterministic event-driven notifications on state transition:
    if (existing) {
      // Material implementation change
      const implChanged =
        updates.implementationInfo !== undefined &&
        updates.implementationInfo !== existing.implementationInfo;
      const devsChanged =
        updates.keyDevelopments !== undefined &&
        JSON.stringify(updates.keyDevelopments) !== JSON.stringify(existing.keyDevelopments);

      if (implChanged || devsChanged) {
        await dispatchPolicyMonitoringNotification(
          'Material Policy Implementation Update',
          `Documented implementation details updated for "${existing.title}" (${id}).`,
          'research'
        );
      }

      // Effective date approaching when date is newly set or updated
      if (
        updates.effectiveOrObservedDate &&
        updates.effectiveOrObservedDate !== existing.effectiveOrObservedDate &&
        checkEffectiveDateApproaching(updates.effectiveOrObservedDate)
      ) {
        await dispatchPolicyMonitoringNotification(
          'Policy Effective Date Approaching',
          `Monitored policy "${existing.title}" has an upcoming effective date of ${updates.effectiveOrObservedDate}.`,
          'system'
        );
      }
    }
  };

  const verifyPolicyMonitoringItem = async (
    id: string,
    verificationNotes?: string
  ): Promise<void> => {
    const existing = policyMonitoringItems.find((p) => p.id === id);
    const now = new Date().toISOString();
    const verifierName = currentUser?.name || 'Authorized Supervisor';
    const updates: Partial<PolicyMonitoringItem> = {
      status: 'Verified',
      verifiedBy: verifierName,
      verifiedAt: now,
      verificationNotes: verificationNotes || existing?.verificationNotes,
      updatedAt: now,
    };

    setPolicyMonitoringItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );

    addAuditLog(
      'Policy Monitoring Verified',
      `Certified policy monitoring record "${existing?.title || id}" as Verified by ${verifierName}`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'policy_monitoring', id), cleanData(updates));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `policy_monitoring/${id}`);
      }
    }

    await dispatchPolicyMonitoringNotification(
      'Policy Monitoring Record Verified',
      `"${existing?.title || id}" has been verified by ${verifierName}.`,
      'research'
    );
  };

  const escalatePolicyMonitoringItem = async (
    id: string,
    escalationReason: string
  ): Promise<void> => {
    const existing = policyMonitoringItems.find((p) => p.id === id);
    const now = new Date().toISOString();
    const escalatorName = currentUser?.name || 'Authorized Supervisor';
    const updates: Partial<PolicyMonitoringItem> = {
      status: 'Escalated',
      priority: 'Critical',
      escalatedBy: escalatorName,
      escalatedAt: now,
      escalationReason,
      updatedAt: now,
    };

    setPolicyMonitoringItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );

    addAuditLog(
      'Policy Monitoring Escalated',
      `Escalated policy monitoring record "${existing?.title || id}" to Critical by ${escalatorName}: ${escalationReason}`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await updateDoc(doc(db, 'policy_monitoring', id), cleanData(updates));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `policy_monitoring/${id}`);
      }
    }

    await dispatchPolicyMonitoringNotification(
      'Policy Monitoring Record Escalated',
      `"${existing?.title || id}" was escalated to Critical priority by ${escalatorName}: ${escalationReason}`,
      'system'
    );
  };

  const linkEntityToPolicyMonitoring = async (
    policyId: string,
    entityType:
      | 'issue'
      | 'research'
      | 'evidence'
      | 'project'
      | 'report'
      | 'knowledge'
      | 'document'
      | 'dataset',
    entityId: string
  ): Promise<void> => {
    const target = policyMonitoringItems.find((p) => p.id === policyId);
    if (!target) return;

    const updates: Partial<PolicyMonitoringItem> = {};
    if (entityType === 'issue' && !(target.relatedIssueIds || []).includes(entityId)) {
      updates.relatedIssueIds = [...(target.relatedIssueIds || []), entityId];
    } else if (entityType === 'research' && !(target.relatedResearchIds || []).includes(entityId)) {
      updates.relatedResearchIds = [...(target.relatedResearchIds || []), entityId];
    } else if (entityType === 'evidence' && !(target.relatedEvidenceIds || []).includes(entityId)) {
      updates.relatedEvidenceIds = [...(target.relatedEvidenceIds || []), entityId];
    } else if (entityType === 'project' && !(target.relatedProjectIds || []).includes(entityId)) {
      updates.relatedProjectIds = [...(target.relatedProjectIds || []), entityId];
    } else if (entityType === 'report' && !(target.relatedReportIds || []).includes(entityId)) {
      updates.relatedReportIds = [...(target.relatedReportIds || []), entityId];
    } else if (entityType === 'knowledge' && !(target.relatedKnowledgeIds || []).includes(entityId)) {
      updates.relatedKnowledgeIds = [...(target.relatedKnowledgeIds || []), entityId];
    } else if (entityType === 'document' && !(target.relatedDocumentIds || []).includes(entityId)) {
      updates.relatedDocumentIds = [...(target.relatedDocumentIds || []), entityId];
    } else if (entityType === 'dataset' && !(target.relatedDatasetIds || []).includes(entityId)) {
      updates.relatedDatasetIds = [...(target.relatedDatasetIds || []), entityId];
    }

    if (Object.keys(updates).length > 0) {
      await updatePolicyMonitoringItem(policyId, updates);
      addAuditLog(
        'Policy Monitoring Relationship Added',
        `Linked ${entityType} (${entityId}) to policy monitoring record "${target.title}" (${policyId})`
      );
    }
  };

  const unlinkEntityFromPolicyMonitoring = async (
    policyId: string,
    entityType:
      | 'issue'
      | 'research'
      | 'evidence'
      | 'project'
      | 'report'
      | 'knowledge'
      | 'document'
      | 'dataset',
    entityId: string
  ): Promise<void> => {
    const target = policyMonitoringItems.find((p) => p.id === policyId);
    if (!target) return;

    const updates: Partial<PolicyMonitoringItem> = {};
    if (entityType === 'issue') {
      updates.relatedIssueIds = (target.relatedIssueIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'research') {
      updates.relatedResearchIds = (target.relatedResearchIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'evidence') {
      updates.relatedEvidenceIds = (target.relatedEvidenceIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'project') {
      updates.relatedProjectIds = (target.relatedProjectIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'report') {
      updates.relatedReportIds = (target.relatedReportIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'knowledge') {
      updates.relatedKnowledgeIds = (target.relatedKnowledgeIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'document') {
      updates.relatedDocumentIds = (target.relatedDocumentIds || []).filter((id) => id !== entityId);
    } else if (entityType === 'dataset') {
      updates.relatedDatasetIds = (target.relatedDatasetIds || []).filter((id) => id !== entityId);
    }

    await updatePolicyMonitoringItem(policyId, updates);
    addAuditLog(
      'Policy Monitoring Relationship Removed',
      `Unlinked ${entityType} (${entityId}) from policy monitoring record "${target.title}" (${policyId})`
    );
  };

  const savePolicyMonitoringBrief = async (
    policyId: string,
    brief: PolicyMonitoringBrief
  ): Promise<void> => {
    await updatePolicyMonitoringItem(policyId, { latestMonitoringBrief: brief });
    addAuditLog(
      'Policy Monitoring Brief Generated',
      `Generated AI-Assisted Monitoring Brief for policy record "${brief.policyTitle}" (${policyId})`
    );
  };

  const deletePolicyMonitoringItem = async (id: string): Promise<void> => {
    const existing = policyMonitoringItems.find((p) => p.id === id);
    setPolicyMonitoringItems((prev) => prev.filter((p) => p.id !== id));
    addAuditLog(
      'Policy Monitoring Deleted',
      `Removed policy monitoring record "${existing?.title || id}" (${id})`
    );

    if (firebaseReady && !isDemoMode && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'policy_monitoring', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `policy_monitoring/${id}`);
      }
    }
  };

  return {
    theme,
    toggleTheme,
    setThemeMode,
    currentUser,
    switchUser,
    loginCustomUser,
    logout,
    updateProfile,
    allUsers,
    isDemoMode,
    isAuthLoading,
    isDataLoading,
    firebaseStatus: getFirebaseStatus(),
    // Firebase Auth Actions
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
    // Evidence & Data Intelligence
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
    // Audit
    auditLogs,
    addAuditLog,
  };
}
