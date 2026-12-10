// Educate Africa Institute (EAI) - Research Assistant Service
// Phase 3 Part 1: Conversational Foundation & Firestore Persistence Layer

import {
  ResearchConversation,
  ResearchMessage,
  ResearchMode,
  AssistantChatResponse,
  EpistemicLabel,
  ResearchCitation,
} from '../types/assistant';
import {
  calculateWeightedMaturityScore,
  determineEvidenceIndicator,
  detectSourceConflicts,
  identifyResearchGaps,
  extractTraceableClaims,
  determineSynthesisArchetype,
  generateFiveStageActions,
  evaluateAntiFabricationRules,
} from './evidenceIntelligenceService';
import { CANONICAL_GLOBAL_SOURCES } from '../data/canonicalGlobalSources';
import { searchGlobalSources } from './sourceRetrievalService';
import { SourceRegistryItem } from '../types/sourceRegistry';
import { db, auth, isFirebaseInitialized } from './firebase';
import { getAuthHeaders } from './auth';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  writeBatch,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';

const productionRuntime = Boolean((import.meta as any).env?.PROD);

const DEMO_KEYS = {
  CONVERSATIONS: 'eai_assistant_conversations_v1',
  MESSAGES: 'eai_assistant_messages_v1',
};

// Clean undefined values for Firestore compatibility
function sanitizeData<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      result[key] = sanitizeData(value);
    } else if (Array.isArray(value)) {
      result[key] = value
        .filter((item) => item !== undefined)
        .map((item) =>
          item !== null && typeof item === 'object' ? sanitizeData(item) : item
        );
    } else {
      result[key] = value;
    }
  }
  return result;
}

// Tracking active generation requests and in-progress deletions to prevent race conditions
const activeGenerations = new Map<string, AbortController>();
const deletionInProgress = new Set<string>();

export function isConversationDeleting(conversationId: string): boolean {
  return deletionInProgress.has(conversationId);
}

export function abortActiveGeneration(conversationId: string): void {
  const controller = activeGenerations.get(conversationId);
  if (controller) {
    try {
      controller.abort();
    } catch (e) {
      // Ignore abort errors
    }
    activeGenerations.delete(conversationId);
  }
}

// Storage adapter interface for dependency injection & controlled mock testing
export interface ResearchAssistantFirestoreAdapter {
  getAuthCurrentUser: () => { uid: string } | null;
  getDoc: (ref: any) => Promise<{ exists: () => boolean; data: () => any }>;
  getDocs: (query: any) => Promise<{ docs: Array<{ id: string; ref: any; data: () => any }> }>;
  deleteDoc: (ref: any) => Promise<void>;
  updateDoc: (ref: any, data: any) => Promise<void>;
  setDoc?: (ref: any, data: any) => Promise<void>;
  createBatch: () => {
    delete: (ref: any) => void;
    commit: () => Promise<void>;
  };
  collection: (name: string) => any;
  doc: (collection: string, id: string) => any;
  query: (collectionRef: any, ...constraints: any[]) => any;
  where: (field: string, op: string, value: any) => any;
}

export function getDefaultFirestoreAdapter(): ResearchAssistantFirestoreAdapter | null {
  if (!isFirebaseInitialized() || !db) return null;
  return {
    getAuthCurrentUser: () => (auth?.currentUser ? { uid: auth.currentUser.uid } : null),
    getDoc: (ref) => getDoc(ref),
    getDocs: (q) => getDocs(q),
    deleteDoc: (ref) => deleteDoc(ref),
    updateDoc: (ref, data) => updateDoc(ref, data),
    setDoc: (ref, data) => setDoc(ref, data),
    createBatch: () => {
      const b = writeBatch(db);
      return {
        delete: (ref) => b.delete(ref),
        commit: () => b.commit(),
      };
    },
    collection: (name) => collection(db, name),
    doc: (colName, id) => doc(db, colName, id),
    query: (colRef, ...constraints) => query(colRef, ...constraints),
    where: (field, op, value) => where(field, op as any, value),
  };
}

// -------------------------------------------------------------
// 1. Real-time Subscription to User Conversations
// -------------------------------------------------------------
export function subscribeToUserConversations(
  userId: string,
  onUpdate: (conversations: ResearchConversation[]) => void
): () => void {
  if (!userId) {
    onUpdate([]);
    return () => {};
  }

  // Check if live Firebase is active
  if (isFirebaseInitialized() && db) {
    try {
      const convsRef = collection(db, 'research_conversations');
      const q = query(convsRef, where('ownerId', '==', userId));

      return onSnapshot(
        q,
        (snapshot) => {
          const list: ResearchConversation[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ResearchConversation, 'id'>),
          }));
          // Sort client-side by updatedAt descending (index-free and fast)
          list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          onUpdate(list);
        },
        (error) => {
          console.warn('[EAI Assistant] Firestore conversation listener error:', error.message);
          onUpdate(productionRuntime ? [] : loadLocalConversations(userId));
        }
      );
    } catch (err: any) {
      console.warn('[EAI Assistant] Failed to subscribe to Firestore conversations:', err);
      if (productionRuntime) {
        onUpdate([]);
        return () => {};
      }
    }
  }

  // Local fallback is restricted to development/preview only.
  if (productionRuntime) {
    onUpdate([]);
    return () => {};
  }
  const cached = loadLocalConversations(userId);
  onUpdate(cached);
  return () => {};
}

// -------------------------------------------------------------
// 2. Real-time Subscription to Conversation Messages
// -------------------------------------------------------------
export function subscribeToConversationMessages(
  conversationId: string,
  userId: string,
  onUpdate: (messages: ResearchMessage[]) => void
): () => void {
  if (!conversationId) {
    onUpdate([]);
    return () => {};
  }

  if (isFirebaseInitialized() && db) {
    try {
      const msgsRef = collection(db, 'research_messages');
      const q = query(
        msgsRef,
        where('conversationId', '==', conversationId),
        where('ownerId', '==', userId)
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const list: ResearchMessage[] = snapshot.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ResearchMessage, 'id'>),
            }))
            .filter((m) => m.ownerId === userId); // Owner safety check

          // Sort client-side chronologically
          list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          onUpdate(list);
        },
        (error) => {
          console.warn('[EAI Assistant] Firestore message listener notice:', error.message);
          onUpdate(productionRuntime ? [] : loadLocalMessages(conversationId));
        }
      );
    } catch (err: any) {
      console.warn('[EAI Assistant] Failed to subscribe to Firestore messages:', err);
      if (productionRuntime) {
        onUpdate([]);
        return () => {};
      }
    }
  }

  if (productionRuntime) {
    onUpdate([]);
    return () => {};
  }
  const cached = loadLocalMessages(conversationId);
  onUpdate(cached);
  return () => {};
}

// -------------------------------------------------------------
// 3. Create a New Research Conversation
// -------------------------------------------------------------
export async function createResearchConversation(
  userId: string,
  mode: ResearchMode = 'general',
  initialTitle?: string
): Promise<ResearchConversation> {
  const convId = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const newConv: ResearchConversation = {
    id: convId,
    ownerId: userId,
    title: initialTitle || 'New Research Session',
    createdAt: now,
    updatedAt: now,
    researchMode: mode,
    status: 'active',
    summary: '',
    sourceIds: [],
    visibility: 'private',
    messageCount: 0,
  };

  if (isFirebaseInitialized() && db) {
    try {
      await setDoc(doc(db, 'research_conversations', convId), sanitizeData(newConv));
    } catch (e: any) {
      console.warn('[EAI Assistant] Firestore createConversation write error:', e.message);
      if (productionRuntime) throw new Error('Research storage is unavailable. Your session was not saved; please retry later.');
      saveLocalConversation(newConv);
    }
  } else {
    if (productionRuntime) throw new Error('Research storage is unavailable. A research session cannot be created until Firebase is connected.');
    saveLocalConversation(newConv);
  }

  return newConv;
}

// -------------------------------------------------------------
// 4. Send a Message and Receive Assistant Response
// -------------------------------------------------------------
export async function sendChatMessage(
  conversation: ResearchConversation,
  userMessageContent: string,
  history: ResearchMessage[],
  userId: string,
  onProgressState?: (phase: string) => void,
  customAdapter?: ResearchAssistantFirestoreAdapter
): Promise<{ userMsg: ResearchMessage; assistantMsg: ResearchMessage }> {
  // Pre-check: prevent writing new messages to a session that is being deleted
  if (isConversationDeleting(conversation.id) || conversation.status === 'deleting') {
    throw new Error('Cannot send message: This research session is currently being deleted.');
  }

  const adapter = customAdapter || getDefaultFirestoreAdapter();
  if (!adapter && productionRuntime) {
    throw new Error('Research storage is unavailable. No message was saved because Firebase is not connected.');
  }

  const controller = new AbortController();
  activeGenerations.set(conversation.id, controller);

  try {
    const now = new Date().toISOString();
    const userMsgId = `msg_user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    const userMsg: ResearchMessage = {
      id: userMsgId,
      conversationId: conversation.id,
      ownerId: userId,
      role: 'user',
      content: userMessageContent.trim(),
      createdAt: now,
      metadata: {
        researchMode: conversation.researchMode,
      },
    };

    // 1. Verify parent conversation status and save user message
    if (adapter) {
      if (isConversationDeleting(conversation.id)) {
        throw new Error('Message persistence cancelled: Research session is being deleted.');
      }
      const convCheck = await adapter.getDoc(adapter.doc('research_conversations', conversation.id));
      if (!convCheck.exists() || convCheck.data()?.status === 'deleting') {
        throw new Error('Cannot send message: This research session has been deleted or is marked for deletion.');
      }
      try {
        if (adapter.setDoc) {
          await adapter.setDoc(adapter.doc('research_messages', userMsgId), sanitizeData(userMsg));
        } else if (isFirebaseInitialized() && db) {
          await setDoc(doc(db, 'research_messages', userMsgId), sanitizeData(userMsg));
        }
      } catch (e: any) {
        if (e.message?.includes('deleted or is marked for deletion') || e.message?.includes('cancelled')) {
          throw e;
        }
        console.warn('[EAI Assistant] Failed to save user message to Firestore:', e.message);
        if (productionRuntime) throw new Error('Could not save your message to institutional storage. Please retry.');
        saveLocalMessage(userMsg);
      }
    } else {
      if (productionRuntime) throw new Error('Research storage is unavailable. No message was saved.');
      saveLocalMessage(userMsg);
    }

    if (onProgressState) {
      onProgressState('Consulting research canon & multi-turn memory...');
    }

    // 2. Call server-side AI endpoint with abort signal
    let assistantResponse: AssistantChatResponse;
    try {
      const formattedHistory = history.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

      const authHeaders = await getAuthHeaders();
      const response = await fetch('/api/research-assistant/chat', {
        method: 'POST',
        headers: authHeaders,
        signal: controller.signal,
        body: JSON.stringify({
          conversationId: conversation.id,
          currentMessage: userMessageContent.trim(),
          history: formattedHistory,
          researchMode: conversation.researchMode,
          userId,
          conversationOwnerId: conversation.ownerId || userId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from assistant proxy`);
      }

      assistantResponse = await response.json();
    } catch (err: any) {
      if (controller.signal.aborted || isConversationDeleting(conversation.id)) {
        throw new Error('Research synthesis aborted: Session was deleted during generation.');
      }
      console.warn('[EAI Assistant] Server chat call failed:', err);
      if (productionRuntime) {
        throw new Error('The research assistant service is unavailable. No fallback answer was generated; please retry later.');
      }
      assistantResponse = {
        success: true,
        source: 'eai-institutional-local (fallback)',
        content: `## Institutional Research Synthesis\n\n### Executive Overview\nRegarding your inquiry on: **${userMessageContent}**\n\n### FACT (Documented Canon & Statutory Foundations)\n- In decentralized governance architectures, statutory provisions establish baseline mandates, but fiscal predictability dictates frontline execution.\n- Verified field telemetry underscores that equitable learning inputs and pedagogical coaching are foundational to policy realization.\n\n### ANALYSIS (Strategic Interpretation)\n- Institutional capacity constraints require multi-stakeholder coalitions and systematic feedback loops.\n- Clear policy indicators must be established to monitor progress over multi-year horizons.\n\n### UNCERTAINTY\n- Localized cluster variation warrants deeper empirical sampling across non-metropolitan districts.\n\n### DRAFT RESEARCH INTERPRETATION\n*Notice: AI-assisted research intelligence provides analytical inquiry and decision-support. Official EAI policy requires Executive Directorate sign-off.*`,
        suggestedFollowUps: [
          'What statutory provisions govern this issue in Ghana?',
          'How does this compare with regional benchmarks in Kenya?',
          'What empirical evidence exists regarding implementation fidelity?',
        ],
      };
    }

    // Lifecycle check before computing analytics and persisting
    if (controller.signal.aborted || isConversationDeleting(conversation.id)) {
      throw new Error('Message persistence cancelled: Research session is being deleted.');
    }

    // Detect epistemic tags present in content
    const epistemicTags: EpistemicLabel[] = [];
    if (assistantResponse.content.includes('### FACT')) epistemicTags.push('FACT');
    if (assistantResponse.content.includes('### ANALYSIS')) epistemicTags.push('ANALYSIS');
    if (assistantResponse.content.includes('### UNCERTAINTY')) epistemicTags.push('UNCERTAINTY');
    if (assistantResponse.content.includes('### DRAFT RESEARCH INTERPRETATION'))
      epistemicTags.push('DRAFT RESEARCH INTERPRETATION');

    // Compute or extract grounded research intelligence (Phase 3 Part 3)
    const matchedSources = await searchGlobalSources(userMessageContent.trim(), undefined, 5);
    const matchedSourceItems = matchedSources.map((m) => m.source);

    // Evidence maturity based on existing formula: Verified=1.0, Extracted=0.6, Draft=0.25, Superseded=0
    const evidenceMaturityScore = calculateWeightedMaturityScore(
      matchedSourceItems.map((s) => ({
        evidenceStatus: s.tierScore === 1 ? 'Verified' : s.tierScore === 2 ? 'Verified' : 'Extracted',
        tierScore: s.tierScore,
      }))
    );

    const conflicts = detectSourceConflicts(matchedSourceItems, userMessageContent.trim());
    const researchGaps = identifyResearchGaps(matchedSourceItems, userMessageContent.trim());
    const claims = extractTraceableClaims(matchedSourceItems, userMessageContent.trim());
    const evidenceIndicator = determineEvidenceIndicator(
      evidenceMaturityScore,
      matchedSourceItems.length,
      conflicts.length > 0
    );
    const fiveStageRecommendations = generateFiveStageActions(
      userMessageContent.trim(),
      matchedSourceItems,
      evidenceMaturityScore
    );
    const synthesisArchetype = determineSynthesisArchetype(userMessageContent.trim(), conversation.researchMode);

    const assistantMsgId = `msg_ast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const assistantCreatedAt = new Date().toISOString();

    const assistantMsg: ResearchMessage = {
      id: assistantMsgId,
      conversationId: conversation.id,
      ownerId: userId,
      role: 'assistant',
      content: assistantResponse.content,
      citations: assistantResponse.citations || [],
      sourceIds: (assistantResponse.citations || []).map((c) => c.id),
      epistemicTags: epistemicTags.length > 0 ? epistemicTags : ['ANALYSIS'],
      claims: assistantResponse.claims || claims,
      conflicts: assistantResponse.conflicts || conflicts,
      researchGaps: assistantResponse.researchGaps || researchGaps,
      evidenceIndicator: assistantResponse.evidenceIndicator || evidenceIndicator,
      evidenceMaturityScore: assistantResponse.evidenceMaturityScore !== undefined ? assistantResponse.evidenceMaturityScore : evidenceMaturityScore,
      fiveStageRecommendations,
      createdAt: assistantCreatedAt,
      metadata: {
        model: assistantResponse.source,
        suggestedFollowUps: assistantResponse.suggestedFollowUps || [],
        governanceNotice: assistantResponse.governanceNotice,
        researchMode: conversation.researchMode,
        synthesisType: synthesisArchetype,
      },
    };

    // 3. Save assistant message to Firestore with tombstone verification
    if (adapter) {
      if (controller.signal.aborted || isConversationDeleting(conversation.id)) {
        throw new Error('Message persistence cancelled: Research session is being deleted.');
      }
      try {
        const convCheck = await adapter.getDoc(adapter.doc('research_conversations', conversation.id));
        if (!convCheck.exists() || convCheck.data()?.status === 'deleting') {
          throw new Error('Message persistence cancelled: Research session was deleted or is marked for deletion.');
        }
        if (adapter.setDoc) {
          await adapter.setDoc(adapter.doc('research_messages', assistantMsgId), sanitizeData(assistantMsg));
        } else if (isFirebaseInitialized() && db) {
          await setDoc(doc(db, 'research_messages', assistantMsgId), sanitizeData(assistantMsg));
        }
      } catch (e: any) {
        if (e.message?.includes('persistence cancelled') || e.message?.includes('deleted or is marked for deletion')) {
          throw e;
        }
        console.warn('[EAI Assistant] Failed to save assistant message to Firestore:', e.message);
        if (productionRuntime) throw new Error('The response could not be saved to institutional storage. Please retry.');
        saveLocalMessage(assistantMsg);
      }
    } else {
      if (isConversationDeleting(conversation.id)) {
        throw new Error('Message persistence cancelled: Research session is being deleted.');
      }
      if (productionRuntime) throw new Error('Research storage is unavailable. The response was not saved.');
      saveLocalMessage(assistantMsg);
    }

    // 4. Update conversation metadata and title if initial
    let newTitle = conversation.title;
    if (conversation.title === 'New Research Session') {
      newTitle = userMessageContent.trim().slice(0, 48);
      if (userMessageContent.trim().length > 48) newTitle += '...';
    }

    const updatedConvUpdates: Partial<ResearchConversation> = {
      title: newTitle,
      updatedAt: assistantCreatedAt,
      messageCount: (conversation.messageCount || 0) + 2,
    };

    if (adapter) {
      try {
        const convCheck = await adapter.getDoc(adapter.doc('research_conversations', conversation.id));
        if (convCheck.exists() && convCheck.data()?.status !== 'deleting') {
          await adapter.updateDoc(
            adapter.doc('research_conversations', conversation.id),
            sanitizeData(updatedConvUpdates)
          );
        }
      } catch (e: any) {
        console.warn('[EAI Assistant] Failed to update conversation in Firestore:', e.message);
        if (productionRuntime) throw new Error('The research session could not be updated in institutional storage.');
        updateLocalConversation(conversation.id, updatedConvUpdates);
      }
    } else {
      if (productionRuntime) throw new Error('Research storage is unavailable. The research session was not updated.');
      updateLocalConversation(conversation.id, updatedConvUpdates);
    }

    return { userMsg, assistantMsg };
  } finally {
    activeGenerations.delete(conversation.id);
  }
}

// -------------------------------------------------------------
// 5. Delete a Conversation and Its Messages Safely
// -------------------------------------------------------------
export async function deleteResearchConversation(
  conversationId: string,
  userId: string,
  customAdapter?: ResearchAssistantFirestoreAdapter
): Promise<void> {
  if (!conversationId || !conversationId.trim()) {
    throw new Error('Invalid conversation ID provided for deletion.');
  }

  // 1. Immediately register in-memory deletion lifecycle state and abort any active generation
  deletionInProgress.add(conversationId);
  abortActiveGeneration(conversationId);

  const adapter = customAdapter || getDefaultFirestoreAdapter();

  if (adapter) {
    try {
      // 2. Verify caller UID against authenticated Firebase session
      const authUser = adapter.getAuthCurrentUser();
      if (!authUser || !authUser.uid) {
        throw new Error(
          'Authentication Required: Active Firebase user session is required to delete research sessions.'
        );
      }

      if (userId && userId !== authUser.uid) {
        throw new Error(
          'Unauthorized: Caller identity does not match the authenticated session.'
        );
      }

      const effectiveOwnerId = authUser.uid;

      // 3. Verify conversation ownership before deleting
      const convRef = adapter.doc('research_conversations', conversationId);
      const convSnap = await adapter.getDoc(convRef);

      if (convSnap.exists()) {
        const convData = convSnap.data();
        if (convData.ownerId && convData.ownerId !== effectiveOwnerId) {
          throw new Error(
            'Unauthorized: You can only delete research conversations that you own.'
          );
        }

        // Set tombstone status 'deleting' in Firestore so any concurrent reader/writer is blocked
        if (convData.status !== 'deleting') {
          await adapter.updateDoc(convRef, {
            status: 'deleting',
            updatedAt: new Date().toISOString(),
          });
        }
      }

      // 4. Query all messages belonging to this conversation and this owner
      const msgsQuery = adapter.query(
        adapter.collection('research_messages'),
        adapter.where('conversationId', '==', conversationId),
        adapter.where('ownerId', '==', effectiveOwnerId)
      );

      const snapshot = await adapter.getDocs(msgsQuery);

      // 5. Safe deletion order: delete messages in batches FIRST
      // Firestore batch limit is 500 operations per batch; use chunks of 450
      const BATCH_SIZE = 450;
      for (let i = 0; i < snapshot.docs.length; i += BATCH_SIZE) {
        const chunk = snapshot.docs.slice(i, i + BATCH_SIZE);
        const batch = adapter.createBatch();
        for (const d of chunk) {
          if (d.data().ownerId === effectiveOwnerId) {
            batch.delete(d.ref);
          }
        }
        await batch.commit();
      }

      // 6. Delete the conversation document LAST (only if all messages committed)
      if (convSnap.exists()) {
        await adapter.deleteDoc(convRef);
      }

      // 7. Clean local cache only after verified Firestore deletion
      deleteLocalConversation(conversationId);
    } finally {
      deletionInProgress.delete(conversationId);
    }
  } else {
    try {
      if (productionRuntime) {
        throw new Error('Research storage is unavailable. The conversation was not deleted.');
      }
      deleteLocalConversation(conversationId);
    } finally {
      deletionInProgress.delete(conversationId);
    }
  }
}

// -------------------------------------------------------------
// 6. Rename Conversation
// -------------------------------------------------------------
export async function renameResearchConversation(
  conversationId: string,
  newTitle: string
): Promise<void> {
  const updates = { title: newTitle.trim(), updatedAt: new Date().toISOString() };
  if (isFirebaseInitialized() && db) {
    try {
      await updateDoc(doc(db, 'research_conversations', conversationId), sanitizeData(updates));
    } catch (e: any) {
      console.warn('[EAI Assistant] Failed to rename conversation in Firestore:', e.message);
      if (productionRuntime) throw new Error('Could not rename the research session in institutional storage.');
      updateLocalConversation(conversationId, updates);
    }
  } else {
    if (productionRuntime) throw new Error('Research storage is unavailable. The session was not renamed.');
    updateLocalConversation(conversationId, updates);
  }
}

// -------------------------------------------------------------
// 7. Update Research Mode
// -------------------------------------------------------------
export async function updateConversationMode(
  conversationId: string,
  mode: ResearchMode
): Promise<void> {
  const updates = { researchMode: mode, updatedAt: new Date().toISOString() };
  if (isFirebaseInitialized() && db) {
    try {
      await updateDoc(doc(db, 'research_conversations', conversationId), sanitizeData(updates));
    } catch (e: any) {
      console.warn('[EAI Assistant] Failed to update mode in Firestore:', e.message);
      if (productionRuntime) throw new Error('Could not update the research mode in institutional storage.');
      updateLocalConversation(conversationId, updates);
    }
  } else {
    if (productionRuntime) throw new Error('Research storage is unavailable. The research mode was not updated.');
    updateLocalConversation(conversationId, updates);
  }
}

// -------------------------------------------------------------
// Local Storage Fallback Helpers (for Offline/Demo Resilience)
// -------------------------------------------------------------
function loadLocalConversations(userId: string): ResearchConversation[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DEMO_KEYS.CONVERSATIONS);
    if (!raw) return [];
    const list: ResearchConversation[] = JSON.parse(raw);
    return list.filter((c) => c.ownerId === userId);
  } catch {
    return [];
  }
}

function saveLocalConversation(conv: ResearchConversation) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(DEMO_KEYS.CONVERSATIONS);
    const list: ResearchConversation[] = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((c) => c.id !== conv.id);
    localStorage.setItem(DEMO_KEYS.CONVERSATIONS, JSON.stringify([conv, ...filtered]));
  } catch (e) {
    console.error(e);
  }
}

function updateLocalConversation(id: string, updates: Partial<ResearchConversation>) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(DEMO_KEYS.CONVERSATIONS);
    if (!raw) return;
    const list: ResearchConversation[] = JSON.parse(raw);
    const updated = list.map((c) => (c.id === id ? { ...c, ...updates } : c));
    localStorage.setItem(DEMO_KEYS.CONVERSATIONS, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
}

function deleteLocalConversation(id: string) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(DEMO_KEYS.CONVERSATIONS);
    if (raw) {
      const list: ResearchConversation[] = JSON.parse(raw);
      localStorage.setItem(DEMO_KEYS.CONVERSATIONS, JSON.stringify(list.filter((c) => c.id !== id)));
    }
    const rawMsgs = localStorage.getItem(DEMO_KEYS.MESSAGES);
    if (rawMsgs) {
      const msgs: ResearchMessage[] = JSON.parse(rawMsgs);
      localStorage.setItem(
        DEMO_KEYS.MESSAGES,
        JSON.stringify(msgs.filter((m) => m.conversationId !== id))
      );
    }
  } catch (e) {
    console.error(e);
  }
}

function loadLocalMessages(conversationId: string): ResearchMessage[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DEMO_KEYS.MESSAGES);
    if (!raw) return [];
    const list: ResearchMessage[] = JSON.parse(raw);
    return list.filter((m) => m.conversationId === conversationId);
  } catch {
    return [];
  }
}

function saveLocalMessage(msg: ResearchMessage) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(DEMO_KEYS.MESSAGES);
    const list: ResearchMessage[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(DEMO_KEYS.MESSAGES, JSON.stringify([...list, msg]));
  } catch (e) {
    console.error(e);
  }
}
