import { getAuthHeaders } from './auth';

export interface ActivationResponse {
  success: boolean;
  message?: string;
  error?: string;
  role?: string;
  activatedEmail?: string;
  activatedAt?: string;
  retryAfterSec?: number;
}

export interface GenerateDocketResponse {
  success: boolean;
  message?: string;
  error?: string;
  docketId?: string;
  recipientEmail?: string;
  activationCode?: string;
  expiresAt?: string;
  validityHours?: number;
}

export interface ExecutiveStatusResponse {
  success: boolean;
  uid: string;
  email: string;
  role: string;
  isExecutiveDirector: boolean;
  canAccessExecutiveBriefing: boolean;
  canSendExecutiveEmails: boolean;
}

export async function redeemActivationCode(activationCode: string): Promise<ActivationResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/executive/activate', {
    method: 'POST',
    headers,
    body: JSON.stringify({ activationCode }),
  });

  const data = await res.json();
  if (!res.ok) {
    return {
      success: false,
      error: data.error || 'Activation failed',
      retryAfterSec: data.retryAfterSec,
    };
  }
  return data;
}

export async function generateExecutiveActivationDocket(
  recipientEmail: string,
  expirationHours = 24
): Promise<GenerateDocketResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/executive/generate-activation-code', {
    method: 'POST',
    headers,
    body: JSON.stringify({ recipientEmail, expirationHours }),
  });

  const data = await res.json();
  if (!res.ok) {
    return {
      success: false,
      error: data.error || 'Docket generation failed',
    };
  }
  return data;
}

export async function checkExecutiveStatus(): Promise<ExecutiveStatusResponse | null> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/executive/status', {
      headers,
    });
    if (!res.ok) return null;
    return res.json();
  } catch (e) {
    return null;
  }
}
