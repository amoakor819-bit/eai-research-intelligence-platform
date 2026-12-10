// Educate Africa Institute - Research Intelligence Client API
// Strictly handles structured JSON payloads from the server or local deterministic fallbacks

import {
  StructuredIntelligencePayload,
  StructuredPolicyBriefPayload,
  IntelligenceHubFormInput,
  PolicyAdvocacyFormInput,
} from '../types/intelligencePlatform';
import {
  buildHeuristicIntelligencePayload,
  buildHeuristicPolicyBrief,
} from './intelligenceHeuristics';
import { getAuthHeaders } from './auth';

export async function requestMatrixAnalytics(
  input: IntelligenceHubFormInput
): Promise<{ success: boolean; source: string; payload: StructuredIntelligencePayload }> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch('/api/intelligence-hub/matrix-analytics', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }

    const data = await res.json();
    if (data.payload) {
      return {
        success: true,
        source: data.source || 'gemini-3.8-flash (structured-json)',
        payload: data.payload,
      };
    }
    throw new Error('Payload missing in response');
  } catch (err: any) {
    console.warn('Matrix analytics network call failed, falling back to local heuristic matrix:', err);
    const fallback = buildHeuristicIntelligencePayload(input);
    return {
      success: true,
      source: 'eai-heuristic-matrix (local-deterministic)',
      payload: fallback,
    };
  }
}

export async function requestPolicyBriefDraft(
  input: PolicyAdvocacyFormInput
): Promise<{ success: boolean; source: string; payload: StructuredPolicyBriefPayload }> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch('/api/policy-advocacy/generate-brief', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }

    const data = await res.json();
    if (data.payload) {
      return {
        success: true,
        source: data.source || 'gemini-3.8-flash (structured-json)',
        payload: data.payload,
      };
    }
    throw new Error('Payload missing in response');
  } catch (err: any) {
    console.warn('Policy brief drafting call failed, falling back to local heuristic engine:', err);
    const fallback = buildHeuristicPolicyBrief(input);
    return {
      success: true,
      source: 'eai-heuristic-advocacy (local-deterministic)',
      payload: fallback,
    };
  }
}
