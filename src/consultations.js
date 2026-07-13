import { supabase } from './supabase.js';

export async function fetchConsultations() {
  const { data, error } = await supabase
    .from('contact_consultations')
    .select('id, name, email, company, message, status, notification_sent_at, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to load consultations:', error.message, error.code);
    return { error: error.message, consultations: [] };
  }

  return { consultations: data || [] };
}

export async function markConsultationRead(consultationId) {
  const { data, error } = await supabase.functions.invoke('send-consultation-update', {
    body: { consultationId },
  });

  if (error) {
    const message = error.message || 'Request failed';
    const friendly = message.toLowerCase().includes('edge function')
      || message.toLowerCase().includes('failed to send a request')
      ? 'Email service not deployed yet. Open supabase/DEPLOY-EMAIL-NOW.md — deploy send-consultation-update in Supabase Edge Functions, then add RESEND_API_KEY'
      : message;
    return { error: friendly };
  }

  if (data?.error) {
    return { error: data.error, emailSent: false };
  }

  return {
    success: true,
    emailSent: Boolean(data?.emailSent),
    emailError: data?.emailError || null,
  };
}

export async function deleteConsultation(consultationId) {
  const { error } = await supabase
    .from('contact_consultations')
    .delete()
    .eq('id', consultationId);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export function formatConsultationDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderConsultationCard(consultation) {
  const isNew = consultation.status === 'new';
  const company = consultation.company?.trim();
  const wasNotified = Boolean(consultation.notification_sent_at);

  return `
    <article class="consultation-card${isNew ? ' consultation-card--new' : ''}" data-id="${consultation.id}" data-name="${escapeHtml(consultation.name)}">
      <button type="button" class="consultation-delete" aria-label="Delete enquiry" title="Delete enquiry">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2"/>
        </svg>
      </button>
      <div class="consultation-card-header">
        <div>
          <h3 class="consultation-name">${escapeHtml(consultation.name)}</h3>
          ${company ? `<p class="consultation-company">${escapeHtml(company)}</p>` : ''}
        </div>
        <div class="consultation-badges">
          ${isNew ? '<span class="consultation-badge">New</span>' : ''}
          ${wasNotified ? '<span class="consultation-badge consultation-badge--sent">Customer emailed</span>' : ''}
        </div>
      </div>
      <dl class="consultation-meta">
        <div class="consultation-meta-row">
          <dt>Email</dt>
          <dd><a href="mailto:${escapeHtml(consultation.email)}">${escapeHtml(consultation.email)}</a></dd>
        </div>
        <div class="consultation-meta-row">
          <dt>Received</dt>
          <dd>${formatConsultationDate(consultation.created_at)}</dd>
        </div>
      </dl>
      <div class="consultation-message">
        <p class="consultation-message-label">Project details</p>
        <p class="consultation-message-text">${escapeHtml(consultation.message)}</p>
      </div>
      ${isNew ? '<button type="button" class="consultation-mark-read">Mark as read &amp; notify customer</button>' : ''}
      <p class="consultation-feedback" hidden></p>
    </article>
  `;
}
