# Setup v11 (endesha baada ya v10)

1. **Siri mpya ya arifa (mara moja, usiiweke kwenye Git):** SQL Editor ->
   `select vault.create_secret('NENO_REFU_LA_SIRI', 'push_secret');`
2. Edge Functions -> Secrets: weka `PUSH_SECRET` = neno hilo hilo.
3. Edge Functions -> send-push: bandika `send-push.ts` mpya -> Deploy.
4. SQL Editor: endesha `setup_v11.sql` yote.

Majaribio ya SQL (`test_v11.sql`) yanaendeshwa kwenye Postgres ya majaribio yenye `tests/supabase_stub.sql`; si kwa mradi halisi.
