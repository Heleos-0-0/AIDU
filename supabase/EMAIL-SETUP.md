# Email notifications for contact consultations

When staff clicks **Mark as read & notify customer**, an email is sent via a Supabase Edge Function.

## Why you see "Failed to send a request to the Edge Function"

This means the function **`send-consultation-update` is not deployed** on your Supabase project yet (or your site `.env` points at a different project). Follow the steps below.

---

## 1. Run SQL (if not done already)

In Supabase SQL Editor, run:
- `supabase/setup-contact-consultations.sql`

This creates the consultations table and `notification_sent_at` column.

## 2. Deploy the Edge Function

**Option A — Supabase Dashboard**

1. Open your project at [supabase.com/dashboard](https://supabase.com/dashboard)
2. Go to **Edge Functions** → **Deploy a new function**
3. Name it exactly: `send-consultation-update`
4. Paste the code from `supabase/functions/send-consultation-update/index.ts`
5. Deploy

**Option B — Supabase CLI** (from this project folder)

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy send-consultation-update
```

Your project ref is the ID in your Supabase URL: `https://YOUR_PROJECT_REF.supabase.co`

## 3. Add Resend API key (sends the actual email)

1. Create a free account at [resend.com](https://resend.com)
2. Create an API key
3. In Supabase Dashboard → **Project Settings** → **Edge Functions** → **Secrets**, add:

| Secret | Value |
|--------|--------|
| `RESEND_API_KEY` | your Resend API key |
| `CONSULTATION_FROM_EMAIL` | `AIDU <AiDu@info.org>` (after domain verified) |

**For testing** (before domain is verified), use Resend's sandbox sender:

| Secret | Value |
|--------|--------|
| `CONSULTATION_FROM_EMAIL` | `AIDU <onboarding@resend.dev>` |

Sandbox only delivers to the email address on your Resend account.

## 4. Verify your website `.env` matches the same project

In `.env` (copy from `.env.example`):

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

Get these from Supabase → **Settings** → **API**. Restart `npm run dev` after changing `.env`.

## 5. Verify domain (production)

In Resend, verify `info.org` so emails send from `AiDu@info.org`.

## 6. Test

1. Log in to the staff portal
2. Open a **new** contact enquiry
3. Click **Mark as read & notify customer**
4. Customer should receive the email within a minute (check spam)

If the function runs but email fails, the staff card will show the specific Resend error (e.g. missing API key or unverified domain).

---

## Email content

Customers receive:

- Confirmation their enquiry is being reviewed
- Timeline: **3–5 business days** for response
- Contact: AiDu@info.org
