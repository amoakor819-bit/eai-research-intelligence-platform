/**
 * Security Rule Lifecycle & Concurrency Test Suite
 * Validates Firestore rules logic for research_conversations and research_messages
 * according to the exact security rule specifications in firestore.rules.
 *
 * Covers:
 * 1. Allowed owner writes to active conversations
 * 2. Denied writes when conversation is marked 'deleting' (Concurrency-protection)
 * 3. Denied writes when referenced conversation does not exist
 * 4. Denied writes when conversation belongs to another user (Cross-owner boundary)
 * 5. Denied writes for unauthenticated requests
 * 6. Denied writes when caller UID != message ownerId
 * 7. Denied attempts to mutate message ownership
 * 8. Denied attempts to reassign message conversationId
 * 9. Denied updates when parent conversation is marked 'deleting'
 * 10. Allowed cascading message deletions when conversation is 'deleting'
 * 11. Denied cross-owner deletions
 * 12. Concurrency race simulation: Tab B write arriving after Tab A tombstone is rejected
 */

interface RequestAuth {
  uid: string;
}

interface FirestoreContext {
  auth: RequestAuth | null;
  database: string;
  conversations: Map<string, Record<string, any>>;
  messages: Map<string, Record<string, any>>;
}

class FirestoreSecurityRulesEngine {
  private ctx: FirestoreContext;

  constructor(auth: RequestAuth | null = null) {
    this.ctx = {
      auth,
      database: '(default)',
      conversations: new Map(),
      messages: new Map(),
    };
  }

  setAuth(auth: RequestAuth | null) {
    this.ctx.auth = auth;
  }

  seedConversation(id: string, data: Record<string, any>) {
    this.ctx.conversations.set(id, { ...data });
  }

  seedMessage(id: string, data: Record<string, any>) {
    this.ctx.messages.set(id, { ...data });
  }

  // --- Helpers mirroring firestore.rules ---
  private isSignedIn(): boolean {
    return this.ctx.auth !== null;
  }

  private isParentConversationOpen(convId: string): boolean {
    if (!convId || typeof convId !== 'string') return false;
    const exists = this.ctx.conversations.has(convId);
    if (!exists) return false;

    const convData = this.ctx.conversations.get(convId)!;
    const isOwner = convData.ownerId === this.ctx.auth?.uid;
    const notDeleting = !('status' in convData) || convData.status !== 'deleting';

    return isOwner && notDeleting;
  }

  // --- Rule for research_conversations create/update/delete ---
  evaluateConversationCreate(convId: string, resourceData: Record<string, any>): boolean {
    if (!this.isSignedIn()) return false;
    const ownerMatches = resourceData.ownerId === this.ctx.auth?.uid;
    const notDeleting = !('status' in resourceData) || resourceData.status !== 'deleting';
    return ownerMatches && notDeleting;
  }

  evaluateConversationUpdate(convId: string, currentData: Record<string, any>, resourceData: Record<string, any>): boolean {
    if (!this.isSignedIn()) return false;
    const currentOwner = currentData.ownerId === this.ctx.auth?.uid;
    const newOwner = resourceData.ownerId === this.ctx.auth?.uid;
    const notAlreadyDeleting = !('status' in currentData) || currentData.status !== 'deleting';
    return currentOwner && newOwner && notAlreadyDeleting;
  }

  evaluateConversationDelete(convId: string, currentData: Record<string, any>): boolean {
    if (!this.isSignedIn()) return false;
    return currentData.ownerId === this.ctx.auth?.uid;
  }

  // --- Rule for research_messages create/update/delete ---
  evaluateMessageCreate(msgId: string, resourceData: Record<string, any>): boolean {
    if (!this.isSignedIn()) return false;
    if (resourceData.ownerId !== this.ctx.auth?.uid) return false;
    if (!('conversationId' in resourceData) || typeof resourceData.conversationId !== 'string') return false;

    return this.isParentConversationOpen(resourceData.conversationId);
  }

  evaluateMessageUpdate(msgId: string, currentData: Record<string, any>, resourceData: Record<string, any>): boolean {
    if (!this.isSignedIn()) return false;
    if (currentData.ownerId !== this.ctx.auth?.uid) return false;
    if (resourceData.ownerId !== this.ctx.auth?.uid) return false;
    if (!('conversationId' in currentData) || !('conversationId' in resourceData)) return false;
    if (resourceData.conversationId !== currentData.conversationId) return false;

    return this.isParentConversationOpen(currentData.conversationId);
  }

  evaluateMessageDelete(msgId: string, currentData: Record<string, any>): boolean {
    if (!this.isSignedIn()) return false;
    return currentData.ownerId === this.ctx.auth?.uid;
  }
}

// Test Runner
async function runRulesTests() {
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

  console.log('=== TEST SUITE: Firestore Rules Lifecycle & Concurrency Verification ===\n');

  // Test 1: Allowed owner write to active conversation
  console.log('--- Test 1: Allowed owner message write to active conversation ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_active', { id: 'conv_active', ownerId: 'usr_alice', status: 'active' });

    const allowed = engine.evaluateMessageCreate('msg_1', {
      id: 'msg_1',
      conversationId: 'conv_active',
      ownerId: 'usr_alice',
      role: 'user',
      content: 'Hello research team',
    });
    assert(allowed === true, 'Owner write to active conversation permitted');
  }

  // Test 2: Denied write when conversation is marked 'deleting' (CONCURRENCY LOCK)
  console.log('\n--- Test 2: Denied message write when conversation is marked "deleting" ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_deleting', { id: 'conv_deleting', ownerId: 'usr_alice', status: 'deleting' });

    const allowed = engine.evaluateMessageCreate('msg_2', {
      id: 'msg_2',
      conversationId: 'conv_deleting',
      ownerId: 'usr_alice',
      role: 'user',
      content: 'Should be rejected',
    });
    assert(allowed === false, 'Write to deleting conversation strictly rejected by rules');
  }

  // Test 3: Denied write when referenced conversation does not exist
  console.log('\n--- Test 3: Denied message write when referenced conversation does not exist ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    // conv_missing does not exist

    const allowed = engine.evaluateMessageCreate('msg_3', {
      id: 'msg_3',
      conversationId: 'conv_missing',
      ownerId: 'usr_alice',
      role: 'user',
      content: 'Should be rejected',
    });
    assert(allowed === false, 'Write referencing non-existent conversation rejected');
  }

  // Test 4: Denied write when conversation belongs to another user
  console.log('\n--- Test 4: Denied message write to another user\'s conversation ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_bob', { id: 'conv_bob', ownerId: 'usr_bob', status: 'active' });

    const allowed = engine.evaluateMessageCreate('msg_4', {
      id: 'msg_4',
      conversationId: 'conv_bob',
      ownerId: 'usr_alice',
      role: 'user',
      content: 'Intrusion attempt',
    });
    assert(allowed === false, 'Cross-owner conversation write rejected');
  }

  // Test 5: Denied writes for unauthenticated requests
  console.log('\n--- Test 5: Denied message write for unauthenticated caller ---');
  {
    const engine = new FirestoreSecurityRulesEngine(null); // Unauthenticated
    engine.seedConversation('conv_active', { id: 'conv_active', ownerId: 'usr_alice', status: 'active' });

    const allowed = engine.evaluateMessageCreate('msg_5', {
      id: 'msg_5',
      conversationId: 'conv_active',
      ownerId: 'usr_alice',
      role: 'user',
      content: 'Unauthenticated write',
    });
    assert(allowed === false, 'Unauthenticated message write rejected');
  }

  // Test 6: Denied writes when caller UID != message ownerId
  console.log('\n--- Test 6: Denied write when caller UID does not match message ownerId ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_active', { id: 'conv_active', ownerId: 'usr_alice', status: 'active' });

    const allowed = engine.evaluateMessageCreate('msg_6', {
      id: 'msg_6',
      conversationId: 'conv_active',
      ownerId: 'usr_spoofed_bob',
      role: 'user',
      content: 'Spoofed ownerId',
    });
    assert(allowed === false, 'Mismatched message ownerId rejected');
  }

  // Test 7: Denied attempts to mutate message ownership
  console.log('\n--- Test 7: Denied attempts to mutate message ownership ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_active', { id: 'conv_active', ownerId: 'usr_alice', status: 'active' });
    const currentMsg = { id: 'msg_7', conversationId: 'conv_active', ownerId: 'usr_alice', content: 'Original' };

    const allowed = engine.evaluateMessageUpdate('msg_7', currentMsg, {
      ...currentMsg,
      ownerId: 'usr_charlie', // Attempt to reassign ownership
    });
    assert(allowed === false, 'Message ownership mutation rejected');
  }

  // Test 8: Denied attempts to reassign message conversationId
  console.log('\n--- Test 8: Denied attempts to reassign message conversationId ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_1', { id: 'conv_1', ownerId: 'usr_alice', status: 'active' });
    engine.seedConversation('conv_2', { id: 'conv_2', ownerId: 'usr_alice', status: 'active' });
    const currentMsg = { id: 'msg_8', conversationId: 'conv_1', ownerId: 'usr_alice', content: 'Original' };

    const allowed = engine.evaluateMessageUpdate('msg_8', currentMsg, {
      ...currentMsg,
      conversationId: 'conv_2', // Attempt to move message to another conversation
    });
    assert(allowed === false, 'Message conversationId reassignment rejected');
  }

  // Test 9: Denied message update when parent conversation is marked 'deleting'
  console.log('\n--- Test 9: Denied message update when parent conversation is marked "deleting" ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_del', { id: 'conv_del', ownerId: 'usr_alice', status: 'deleting' });
    const currentMsg = { id: 'msg_9', conversationId: 'conv_del', ownerId: 'usr_alice', content: 'Original' };

    const allowed = engine.evaluateMessageUpdate('msg_9', currentMsg, {
      ...currentMsg,
      content: 'Attempted edit during deletion',
    });
    assert(allowed === false, 'Message update rejected while conversation is deleting');
  }

  // Test 10: Allowed cascading message deletion when conversation is 'deleting'
  console.log('\n--- Test 10: Allowed message deletion during cascading cleanup ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    engine.seedConversation('conv_del', { id: 'conv_del', ownerId: 'usr_alice', status: 'deleting' });
    const currentMsg = { id: 'msg_10', conversationId: 'conv_del', ownerId: 'usr_alice', content: 'To delete' };

    const allowed = engine.evaluateMessageDelete('msg_10', currentMsg);
    assert(allowed === true, 'Owner message deletion permitted during cascade cleanup');
  }

  // Test 11: Denied cross-owner message deletion
  console.log('\n--- Test 11: Denied cross-owner message deletion ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_bob' });
    const aliceMsg = { id: 'msg_alice', conversationId: 'conv_alice', ownerId: 'usr_alice', content: 'Private' };

    const allowed = engine.evaluateMessageDelete('msg_alice', aliceMsg);
    assert(allowed === false, 'Cross-owner message deletion strictly denied');
  }

  // Test 12: Concurrency Race Simulation (Tab A deletes, Tab B writes)
  console.log('\n--- Test 12: Concurrency Race Simulation (Tab A initiates deletion, Tab B writes) ---');
  {
    const sharedEngine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    sharedEngine.seedConversation('conv_shared', {
      id: 'conv_shared',
      ownerId: 'usr_alice',
      status: 'active',
      title: 'Active Research Dossier',
    });

    // Step 1: Tab A initiates deletion -> transitions status to 'deleting'
    const tabA_UpdateAllowed = sharedEngine.evaluateConversationUpdate(
      'conv_shared',
      { id: 'conv_shared', ownerId: 'usr_alice', status: 'active' },
      { id: 'conv_shared', ownerId: 'usr_alice', status: 'deleting' }
    );
    assert(tabA_UpdateAllowed === true, 'Tab A transitions conversation to "deleting" status');

    // State is committed to database
    sharedEngine.seedConversation('conv_shared', {
      id: 'conv_shared',
      ownerId: 'usr_alice',
      status: 'deleting',
      title: 'Active Research Dossier',
    });

    // Step 2: Tab B sends a prompt right now (before client-side cache in Tab B refreshed)
    const tabB_WriteAllowed = sharedEngine.evaluateMessageCreate('msg_race', {
      id: 'msg_race',
      conversationId: 'conv_shared',
      ownerId: 'usr_alice',
      role: 'user',
      content: 'In-flight message from Tab B',
    });

    // Verification: Database rules reject the write immediately!
    assert(tabB_WriteAllowed === false, 'Tab B write REJECTED by Firestore rules engine immediately upon deletion lock');

    // Step 3: Tab A proceeds to clean up messages and remove conversation
    const tabA_MsgCleanupAllowed = sharedEngine.evaluateMessageDelete('msg_old', {
      id: 'msg_old',
      conversationId: 'conv_shared',
      ownerId: 'usr_alice',
    });
    assert(tabA_MsgCleanupAllowed === true, 'Tab A successfully cleans up existing messages');

    const tabA_ConvDeleteAllowed = sharedEngine.evaluateConversationDelete('conv_shared', {
      id: 'conv_shared',
      ownerId: 'usr_alice',
      status: 'deleting',
    });
    assert(tabA_ConvDeleteAllowed === true, 'Tab A deletes parent conversation document');
  }

  // Test 13: Denied attempt to reopen or modify conversation when status is 'deleting'
  console.log('\n--- Test 13: Denied attempt to reopen or modify conversation when status is "deleting" ---');
  {
    const engine = new FirestoreSecurityRulesEngine({ uid: 'usr_alice' });
    const currentDeletingConv = {
      id: 'conv_tombstone',
      ownerId: 'usr_alice',
      status: 'deleting',
      title: 'Tombstone Conversation',
    };

    // Attempt 1: Try to reset status back to 'active' (reopening attack)
    const reopenAllowed = engine.evaluateConversationUpdate('conv_tombstone', currentDeletingConv, {
      ...currentDeletingConv,
      status: 'active',
    });
    assert(reopenAllowed === false, 'Reopening conversation from deleting to active strictly rejected');

    // Attempt 2: Try to rename conversation while marked 'deleting'
    const renameAllowed = engine.evaluateConversationUpdate('conv_tombstone', currentDeletingConv, {
      ...currentDeletingConv,
      title: 'New Name While Deleting',
    });
    assert(renameAllowed === false, 'Modifying conversation while marked deleting strictly rejected');
  }

  console.log(`\n=== RESULTS: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) {
    process.exit(1);
  }
}

runRulesTests().catch((err) => {
  console.error('Rules test error:', err);
  process.exit(1);
});
