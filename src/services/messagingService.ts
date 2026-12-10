import { getAuthHeaders } from './auth';
import { InstitutionalEmailMessage, EmailDeliveryStatus } from '../types';

export interface SendEmailPayload {
  recipients: string[];
  ccRecipients?: string[];
  subject: string;
  body: string;
  asExecutiveDirector?: boolean;
  attachment?: {
    filename: string;
    content: string; // base64 string
    contentType?: string;
  };
  idempotencyKey?: string;
}

export interface SendEmailResponse {
  success: boolean;
  message: string;
  deliveryStatus: EmailDeliveryStatus;
  providerStatus?: string;
  providerMessageId?: string;
  recipients?: string[];
  error?: string;
}

export interface MessagingProviderStatus {
  success: boolean;
  isConfigured: boolean;
  providerType: 'smtp' | 'unconfigured';
  host: string | null;
  port?: number | null;
  fromAddress: string | null;
  missingSettings?: string[];
  settingsPresent?: {
    hasHost: boolean;
    hasPort: boolean;
    hasUser: boolean;
    hasPass: boolean;
    hasFrom: boolean;
  };
  connectionVerified?: boolean | null;
  connectionMessage?: string | null;
  connectionError?: string | null;
}

export async function sendInstitutionalEmail(
  payload: SendEmailPayload
): Promise<SendEmailResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/messaging/send-email', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok && res.status !== 502) {
    throw new Error(data.error || `Failed to send institutional email (${res.status})`);
  }
  return data;
}

export async function fetchMessagingProviderStatus(): Promise<MessagingProviderStatus> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/messaging/provider-status', {
    headers,
  });
  if (!res.ok) {
    return {
      success: false,
      isConfigured: false,
      providerType: 'unconfigured',
      host: null,
      fromAddress: null,
    };
  }
  return res.json();
}

export async function verifyMessagingProvider(): Promise<MessagingProviderStatus> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/messaging/provider-status?verify=true', {
    headers,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Provider verification failed');
  }
  return data;
}

export async function fetchMessagingLogs(): Promise<{ success: boolean; count: number; logs: any[] }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/messaging/logs', {
    headers,
  });
  if (!res.ok) {
    return { success: false, count: 0, logs: [] };
  }
  return res.json();
}
