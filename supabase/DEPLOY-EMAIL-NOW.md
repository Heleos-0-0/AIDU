# Deploy customer email — 5 minutes

You're seeing the error because **`send-consultation-update` is not deployed yet**.

## Option A — Supabase Dashboard (easiest)

### 1. Deploy the function

1. Open https://supabase.com/dashboard/project/opbcfjpzgltgtiqpjerx
2. Click **Edge Functions** in the left menu
3. Click **Deploy a new function** (or **New edge function**)
4. **Function name:** `send-consultation-update` ← must match exactly
5. Delete any template code in the editor
6. Copy **all** of `supabase/functions/send-consultation-update/index.ts` from this project and paste it in
7. Click **Deploy function**

You should see `send-consultation-update` in the list with status Active.

### 2. Add email secrets

1. **Project Settings** (gear) → **Edge Functions** → **Secrets**
2. Click **Add new secret** for each:

| Name | Value |
|------|--------|
| `RESEND_API_KEY` | From https://resend.com/api-keys |
| `CONSULTATION_FROM_EMAIL` | `AIDU <onboarding@resend.dev>` |

> Testing: `onboarding@resend.dev` only sends to **your Resend account email**.  
> Production: verify `info.org` in Resend, then use `AIDU <AiDu@info.org>`.

### 3. Test

1. Refresh staff portal (`/staff.html`)
2. Click **Mark as read & notify customer**
3. Customer should receive email within ~1 minute

---

## Option B — Terminal (if Dashboard is confusing)

```bash
cd d:\aidu.website
npx supabase login
npx supabase functions deploy send-consultation-update --project-ref opbcfjpzgltgtiqpjerx
```

Then add secrets in Dashboard (step 2 above).

---

## Still broken?

| Symptom | Fix |
|---------|-----|
| Same "not deployed" error | Function name must be exactly `send-consultation-update` |
| "Email service not configured" | Add `RESEND_API_KEY` secret |
| "Email failed" in card | Check Resend dashboard; verify domain or use sandbox sender |
| Wrong project | `.env` must use `opbcfjpzgltgtiqpjerx` URL |

Direct link to your project: https://supabase.com/dashboard/project/opbcfjpzgltgtiqpjerx/functions
