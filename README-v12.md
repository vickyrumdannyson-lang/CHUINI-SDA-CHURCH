# Supabase setup v12 + Choir

Run existing church schema through `setup_v11.sql` first. Then run in order:

1. `setup_v12.sql`
2. `chuini_kwaya_setup.sql`
3. `chuini_kwaya_v2.sql`
4. `chuini_kwaya_seed_2026.sql`

All are designed to be safely re-run. Back up production data before applying. Check SQL Editor output and confirm the tables/functions exist before rebuilding the Android app.

`setup_v12.sql` creates a private `chat-media` bucket. Chat objects use `<conversation_id>/<user_id>/<file>` paths; signed URLs are generated in the app. Do not change the bucket to public.

The Choir v2 authority chain is: church `super_admin` appoints one chairperson; chairperson appoints the other supported choir roles; chairperson/secretary manage membership. Finance RPCs require chairperson/treasurer/super-admin. Changes are written to the existing `audit_log`. Choir push recipients are filtered to active choir members and grouped by their `push_tokens.lang`.

FCM requires a valid root `google-services.json`, deployed `send-push` Edge Function, `FIREBASE_SERVICE_ACCOUNT`, and matching Vault `push_secret` / Edge Function `PUSH_SECRET`.
