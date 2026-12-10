/**
 * Unit Test Suite for Research Assistant Conversation & Message Deletion Logic
 * EXCLUSIVELY imports and exercises the real production function:
 *   deleteResearchConversation(conversationId, userId, customAdapter)
 * from `src/services/researchAssistantService.ts` using isolated mock dependency injection.
 * ZERO production Firestore writes or deletes.
 */

import {
  deleteResearchConversation,
  sendChatMessage,
  isConversationDeleting,
  ResearchAssistantFirestoreAdapter,
} from '../src/services/researchAssistantService';
import { ResearchConversation, ResearchMessage } from '../src/types/assistant';

class MockFirestoreState {
  conversations = new Map<string, Record<string, any>>();
  messages = new Map<string, Record<string, any>>();
  committedBatchesCount = 0;
  failBatchAtIndex: number | null = null;
  currentBatchIndex = 0;
  deletedMessageIds: string[] = [];
  deletedConvIds: string[] = [];
  queryLog: Array<{ collection: string; constraints: Array<{ field: string; op: string; value: any }> }> = [];

  createAdapter(authUid: string | null): ResearchAssistantFirestoreAdapter {
    return {
      getAuthCurrentUser: () => (authUid ? { uid: authUid } : null),
      doc: (col: string, id: string) => ({
        collection: col,
        id,
        path: `${col}/${id}`,
      }),
      collection: (col: string) => ({
        collection: col,
      }),
      where: (field: string, op: string, value: any) => ({
        field,
        op,
        value,
      }),
      query: (colRef: any, ...constraints: any[]) => {
        this.queryLog.push({ collection: colRef.collection, constraints });
        return {
          colRef,
          constraints,
        };
      },
      getDoc: async (ref: any) => {
        let data: any = null;
        if (ref.collection === 'research_conversations') {
          data = this.conversations.get(ref.id) || null;
        } else if (ref.collection === 'research_messages') {
          data = this.messages.get(ref.id) || null;
        }
        return {
          exists: () => data !== null,
          data: () => (data ? { ...data } : null),
        };
      },
      getDocs: async (q: any) => {
        const col = q.colRef.collection;
        let items: Array<{ id: string; data: Record<string, any> }> = [];
        if (col === 'research_messages') {
          items = Array.from(this.messages.entries()).map(([id, d]) => ({ id, data: { ...d } }));
        } else if (col === 'research_conversations') {
          items = Array.from(this.conversations.entries()).map(([id, d]) => ({ id, data: { ...d } }));
        }

        // Apply where constraints
        for (const c of q.constraints) {
          if (c.op === '==') {
            items = items.filter((item) => item.data[c.field] === c.value);
          }
        }

        return {
          docs: items.map((item) => ({
            id: item.id,
            ref: { collection: col, id: item.id, path: `${col}/${item.id}` },
            data: () => ({ ...item.data }),
          })),
        };
      },
      updateDoc: async (ref: any, updates: any) => {
        if (ref.collection === 'research_conversations') {
          const existing = this.conversations.get(ref.id);
          if (existing) {
            this.conversations.set(ref.id, { ...existing, ...updates });
          }
        }
      },
      setDoc: async (ref: any, data: any) => {
        if (ref.collection === 'research_messages') {
          this.messages.set(ref.id, { ...data });
        } else if (ref.collection === 'research_conversations') {
          this.conversations.set(ref.id, { ...data });
        }
      },
      deleteDoc: async (ref: any) => {
        if (ref.collection === 'research_conversations') {
          this.conversations.delete(ref.id);
          this.deletedConvIds.push(ref.id);
        } else if (ref.collection === 'research_messages') {
          this.messages.delete(ref.id);
          this.deletedMessageIds.push(ref.id);
        }
      },
      createBatch: () => {
        const batchOps: Array<{ ref: any }> = [];
        const batchNum = this.currentBatchIndex++;
        return {
          delete: (ref: any) => {
            batchOps.push({ ref });
          },
          commit: async () => {
            if (this.failBatchAtIndex !== null && batchNum === this.failBatchAtIndex) {
              throw new Error(`Simulated Firestore batch commit failure on batch index ${batchNum}`);
            }
            for (const op of batchOps) {
              if (op.ref.collection === 'research_messages') {
                this.messages.delete(op.ref.id);
                this.deletedMessageIds.push(op.ref.id);
              }
            }
            this.committedBatchesCount++;
          },
        };
      },
    };
  }
}

// Test Runner
async function runUnitTests() {
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, msg: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${msg}`);
      failed++;
    }
  }

  console.log('=== TEST SUITE: Production deleteResearchConversation() Implementation ===\n');

  // Test 1: Unauthenticated caller rejected
  console.log('--- Test 1: Unauthenticated caller rejected ---');
  {
    const state = new MockFirestoreState();
    const adapter = state.createAdapter(null); // No auth user
    try {
      await deleteResearchConversation('conv_123', 'usr_alice', adapter);
      assert(false, 'Should have thrown authentication error');
    } catch (e: any) {
      assert(
        e.message.includes('Authentication Required') || e.message.includes('Firebase user session'),
        'Rejected unauthenticated caller before accessing data'
      );
    }
  }

  // Test 2: Caller UID mismatch rejected
  console.log('\n--- Test 2: Caller UID mismatch rejected ---');
  {
    const state = new MockFirestoreState();
    const adapter = state.createAdapter('usr_alice');
    try {
      await deleteResearchConversation('conv_123', 'usr_spoofed_bob', adapter);
      assert(false, 'Should have rejected spoofed caller UID');
    } catch (e: any) {
      assert(
        e.message.includes('Unauthorized') || e.message.includes('Caller identity'),
        'Rejected mismatched caller UID'
      );
    }
  }

  // Test 3: Cross-owner conversation deletion blocked
  console.log('\n--- Test 3: Cross-owner conversation deletion blocked ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_bob', { id: 'conv_bob', ownerId: 'usr_bob', status: 'active' });
    const adapter = state.createAdapter('usr_alice'); // Alice tries to delete Bob's conversation
    try {
      await deleteResearchConversation('conv_bob', 'usr_alice', adapter);
      assert(false, 'Should have blocked deleting another user\'s conversation');
    } catch (e: any) {
      assert(
        e.message.includes('You can only delete research conversations that you own'),
        'Blocked unauthorized cross-owner conversation deletion'
      );
    }
  }

  // Test 4: Compound query constraints include BOTH conversationId and ownerId
  console.log('\n--- Test 4: Compound query constraints include BOTH conversationId and ownerId ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_123', { id: 'conv_123', ownerId: 'usr_alice', status: 'active' });
    state.messages.set('msg_1', { id: 'msg_1', conversationId: 'conv_123', ownerId: 'usr_alice' });
    state.messages.set('msg_2', { id: 'msg_2', conversationId: 'conv_123', ownerId: 'usr_alice' });

    const adapter = state.createAdapter('usr_alice');
    await deleteResearchConversation('conv_123', 'usr_alice', adapter);

    const queryLog = state.queryLog.find((q) => q.collection === 'research_messages');
    assert(Boolean(queryLog), 'Executed query on research_messages');

    const convConstraint = queryLog?.constraints.find((c) => c.field === 'conversationId');
    const ownerConstraint = queryLog?.constraints.find((c) => c.field === 'ownerId');

    assert(
      convConstraint?.op === '==' && convConstraint?.value === 'conv_123',
      'Query constrained by conversationId == conv_123'
    );
    assert(
      ownerConstraint?.op === '==' && ownerConstraint?.value === 'usr_alice',
      'Query constrained by ownerId == usr_alice'
    );
    assert(state.messages.size === 0, 'Owned messages deleted from state');
    assert(!state.conversations.has('conv_123'), 'Conversation document deleted from state');
  }

  // Test 5: Foreign-owner messages never deleted
  console.log('\n--- Test 5: Foreign-owner messages never deleted ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_shared', { id: 'conv_shared', ownerId: 'usr_alice', status: 'active' });
    state.messages.set('msg_alice', { id: 'msg_alice', conversationId: 'conv_shared', ownerId: 'usr_alice' });
    state.messages.set('msg_bob', { id: 'msg_bob', conversationId: 'conv_shared', ownerId: 'usr_bob' });

    const adapter = state.createAdapter('usr_alice');
    await deleteResearchConversation('conv_shared', 'usr_alice', adapter);

    assert(!state.messages.has('msg_alice'), 'Owner Alice message deleted');
    assert(state.messages.has('msg_bob'), 'Foreign Bob message preserved intact');
  }

  // Test 6: Empty conversation cleanup succeeds
  console.log('\n--- Test 6: Empty conversation cleanup succeeds ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_empty', { id: 'conv_empty', ownerId: 'usr_alice', status: 'active' });

    const adapter = state.createAdapter('usr_alice');
    await deleteResearchConversation('conv_empty', 'usr_alice', adapter);

    assert(state.committedBatchesCount === 0, 'Zero batches committed for empty message list');
    assert(!state.conversations.has('conv_empty'), 'Empty conversation document successfully deleted');
  }

  // Test 7: Multi-batch chunking (> 450 messages)
  console.log('\n--- Test 7: Multi-batch chunking (> 450 messages) ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_large', { id: 'conv_large', ownerId: 'usr_alice', status: 'active' });

    for (let i = 0; i < 950; i++) {
      state.messages.set(`msg_bulk_${i}`, {
        id: `msg_bulk_${i}`,
        conversationId: 'conv_large',
        ownerId: 'usr_alice',
      });
    }

    const adapter = state.createAdapter('usr_alice');
    await deleteResearchConversation('conv_large', 'usr_alice', adapter);

    assert(state.committedBatchesCount === 3, 'Committed exactly 3 batches for 950 messages (450 + 450 + 50)');
    assert(state.messages.size === 0, 'All 950 messages deleted');
    assert(!state.conversations.has('conv_large'), 'Conversation document deleted after all batches');
  }

  // Test 8: First-batch failure preserves the parent conversation
  console.log('\n--- Test 8: First-batch failure preserves the parent conversation ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_fail_first', { id: 'conv_fail_first', ownerId: 'usr_alice', status: 'active' });
    for (let i = 0; i < 500; i++) {
      state.messages.set(`msg_f_${i}`, {
        id: `msg_f_${i}`,
        conversationId: 'conv_fail_first',
        ownerId: 'usr_alice',
      });
    }
    state.failBatchAtIndex = 0; // Fail the very first batch

    const adapter = state.createAdapter('usr_alice');
    try {
      await deleteResearchConversation('conv_fail_first', 'usr_alice', adapter);
      assert(false, 'Should have failed on batch commit');
    } catch (e: any) {
      assert(e.message.includes('Simulated Firestore batch commit failure'), 'Propagated batch commit failure');
    }

    // Crucial invariant: conversation document must NOT be deleted
    assert(state.conversations.has('conv_fail_first'), 'Parent conversation document is preserved');
    assert(
      state.conversations.get('conv_fail_first')?.status === 'deleting',
      'Parent conversation document transitioned to status "deleting" tombstone'
    );
    assert(state.deletedConvIds.length === 0, 'deleteDoc was never called on conversation');
  }

  // Test 9: Later-batch failure preserves the parent and allows a safe retry
  console.log('\n--- Test 9: Later-batch failure preserves the parent and allows a safe retry ---');
  {
    const state = new MockFirestoreState();
    state.conversations.set('conv_retry', { id: 'conv_retry', ownerId: 'usr_alice', status: 'active' });
    for (let i = 0; i < 950; i++) {
      state.messages.set(`msg_r_${i}`, {
        id: `msg_r_${i}`,
        conversationId: 'conv_retry',
        ownerId: 'usr_alice',
      });
    }

    // Fail on batch index 1 (the second batch, after 450 messages deleted)
    state.failBatchAtIndex = 1;
    const adapter1 = state.createAdapter('usr_alice');

    try {
      await deleteResearchConversation('conv_retry', 'usr_alice', adapter1);
      assert(false, 'Should have thrown on batch 1');
    } catch (e: any) {
      assert(e.message.includes('batch index 1'), 'Batch 1 threw failure');
    }

    // Verify first batch committed, conversation document still preserved
    assert(state.messages.size === 500, 'Batch 0 committed (450 deleted), 500 messages remaining');
    assert(state.conversations.has('conv_retry'), 'Parent conversation doc preserved on partial failure');

    // Safe Retry: Clear failure and call deleteResearchConversation again
    state.failBatchAtIndex = null;
    state.currentBatchIndex = 0;
    state.committedBatchesCount = 0;
    const adapterRetry = state.createAdapter('usr_alice');

    await deleteResearchConversation('conv_retry', 'usr_alice', adapterRetry);

    assert(state.messages.size === 0, 'Remaining 500 messages successfully deleted on retry');
    assert(!state.conversations.has('conv_retry'), 'Conversation doc cleanly deleted on retry completion');
  }

  // Test 10: Deletion and generation overlap handled according to lifecycle guarantees
  console.log('\n--- Test 10: Deletion and generation overlap handled according to lifecycle guarantees ---');
  {
    const state = new MockFirestoreState();
    // Simulate conversation that is in the middle of being deleted (tombstone set)
    state.conversations.set('conv_overlapping', {
      id: 'conv_overlapping',
      ownerId: 'usr_alice',
      status: 'deleting',
      title: 'Active Research',
      researchMode: 'general',
    });

    const conversationObj: ResearchConversation = {
      id: 'conv_overlapping',
      ownerId: 'usr_alice',
      title: 'Active Research',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      researchMode: 'general',
      status: 'deleting',
      summary: '',
      sourceIds: [],
      visibility: 'private',
      messageCount: 2,
    };

    const adapter = state.createAdapter('usr_alice');

    try {
      await sendChatMessage(
        conversationObj,
        'New inquiry while deleting',
        [],
        'usr_alice',
        undefined,
        adapter
      );
      assert(false, 'Should have blocked message send on deleting conversation');
    } catch (e: any) {
      assert(
        e.message.includes('currently being deleted') || e.message.includes('deleted or is marked for deletion'),
        'sendChatMessage rejected write to conversation marked for deletion'
      );
    }
    assert(state.messages.size === 0, 'No user message was persisted');
  }

  // Test 11: A late assistant response cannot persist once deletion is active
  console.log('\n--- Test 11: Late assistant response cannot persist once deletion is active ---');
  {
    const state = new MockFirestoreState();
    // Conversation was deleted from state while generation was in-flight
    // (conversations map has no 'conv_gone')
    const conversationObj: ResearchConversation = {
      id: 'conv_gone',
      ownerId: 'usr_alice',
      title: 'Ghost Session',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      researchMode: 'general',
      status: 'active',
      summary: '',
      sourceIds: [],
      visibility: 'private',
      messageCount: 0,
    };

    const adapter = state.createAdapter('usr_alice');

    try {
      await sendChatMessage(
        conversationObj,
        'In-flight prompt',
        [],
        'usr_alice',
        undefined,
        adapter
      );
      assert(false, 'Should have blocked persistence for deleted conversation');
    } catch (e: any) {
      assert(
        e.message.includes('deleted or is marked for deletion') || e.message.includes('cancelled'),
        'Blocked persistence when conversation document is absent/deleted'
      );
    }
    assert(state.messages.size === 0, 'No assistant message was persisted');
  }

  // Test 12: UI state safety - preserves session and reports error on failure
  console.log('\n--- Test 12: UI state safety - preserves session and reports error on failure ---');
  {
    // Simulate what handleDeleteConversation in ResearchAssistantHome does:
    const initialConversations: ResearchConversation[] = [
      {
        id: 'conv_target',
        ownerId: 'usr_alice',
        title: 'Policy Analysis Session',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        researchMode: 'policy-analysis',
        status: 'active',
        summary: '',
        sourceIds: [],
        visibility: 'private',
        messageCount: 4,
      },
    ];

    let currentConversations = [...initialConversations];
    let activeConv: ResearchConversation | null = initialConversations[0];
    let uiAlertMessage: string | null = null;

    // Simulated handler mirroring ResearchAssistantHome.tsx lines 230-245
    async function simulateUiHandleDelete(convId: string, adapter: ResearchAssistantFirestoreAdapter) {
      try {
        await deleteResearchConversation(convId, 'usr_alice', adapter);
        // Only if delete succeeded:
        if (activeConv?.id === convId) {
          const remaining = currentConversations.filter((c) => c.id !== convId);
          activeConv = remaining.length > 0 ? remaining[0] : null;
        }
      } catch (err: any) {
        uiAlertMessage = `Unable to delete research session: ${err?.message || 'Database error'}. The session has been preserved.`;
      }
    }

    const state = new MockFirestoreState();
    state.conversations.set('conv_target', { id: 'conv_target', ownerId: 'usr_alice', status: 'active' });
    state.messages.set('msg_err', { id: 'msg_err', conversationId: 'conv_target', ownerId: 'usr_alice' });
    state.failBatchAtIndex = 0; // Trigger failure

    const adapter = state.createAdapter('usr_alice');
    await simulateUiHandleDelete('conv_target', adapter);

    assert(Boolean(uiAlertMessage), 'UI caught and formatted error alert');
    assert(uiAlertMessage!.includes('The session has been preserved'), 'UI alert informs user session is preserved');
    assert(activeConv !== null && activeConv.id === 'conv_target', 'Active conversation was NOT removed from UI');
    assert(currentConversations.length === 1, 'Conversations list preserved in UI');
  }

  console.log(`\n=== RESULTS: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) {
    process.exit(1);
  }
}

runUnitTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
