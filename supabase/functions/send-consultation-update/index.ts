import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function buildEmailHtml(name: string) {
  const safeName = name.replace(/[<>&]/g, '');
  return `
    <div style="font-family: Inter, Arial, sans-serif; line-height: 1.6; color: #111; max-width: 560px;">
      <p>Hi ${safeName},</p>
      <p>Thank you for contacting <strong>AIDU</strong>. Our team is now reviewing your project enquiry and working on your request.</p>
      <p>Please allow <strong>3–5 business days</strong> for us to review your requirements and get back to you with next steps.</p>
      <p>If you have any urgent questions in the meantime, reply to this email or contact us at <a href="mailto:AiDu@info.org">AiDu@info.org</a>.</p>
      <p>Best regards,<br><strong>The AIDU Team</strong></p>
    </div>
  `;
}

async function sendNotificationEmail(to: string, name: string) {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('CONSULTATION_FROM_EMAIL') || 'AIDU <onboarding@resend.dev>';

  if (!resendKey) {
    return { sent: false, error: 'Email service not configured. Add RESEND_API_KEY to Supabase Edge Function secrets.' };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [to],
      subject: 'Your project enquiry is being reviewed — AIDU',
      html: buildEmailHtml(name),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    return { sent: false, error: `Email failed: ${detail}` };
  }

  return { sent: true };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: staffProfile } = await supabaseAdmin
      .from('staff_profiles')
      .select('id')
      .eq('id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (!staffProfile) {
      return new Response(JSON.stringify({ error: 'Staff access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { consultationId } = await req.json();
    if (!consultationId) {
      return new Response(JSON.stringify({ error: 'Missing consultationId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: consultation, error: fetchError } = await supabaseAdmin
      .from('contact_consultations')
      .select('id, name, email, status, notification_sent_at')
      .eq('id', consultationId)
      .maybeSingle();

    if (fetchError || !consultation) {
      return new Response(JSON.stringify({ error: 'Consultation not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let emailSent = Boolean(consultation.notification_sent_at);
    let emailError: string | null = null;

    if (!consultation.notification_sent_at) {
      const emailResult = await sendNotificationEmail(consultation.email, consultation.name);
      emailSent = emailResult.sent;
      emailError = emailResult.error ?? null;
    }

    const { error: updateError } = await supabaseAdmin
      .from('contact_consultations')
      .update({
        status: 'read',
        notification_sent_at: emailSent ? new Date().toISOString() : consultation.notification_sent_at,
      })
      .eq('id', consultationId);

    if (updateError) {
      return new Response(JSON.stringify({ error: updateError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        emailSent,
        emailError,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
