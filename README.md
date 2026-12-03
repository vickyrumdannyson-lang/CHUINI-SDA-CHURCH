# CHUINI SDA CHURCH ZANZIBAR — App ya Android

React Native (Expo) + Supabase (database, usajili, usalama wa majukumu).

## Usanidi wa Supabase (mara moja)
1. supabase.com → New project.
2. SQL Editor → bandika `supabase.sql` → Run.
3. Project Settings → API → nakili **Project URL** na **anon public key** → weka kwenye `src/config.ts`.
4. Jisajili kwenye app, kisha endesha mstari wa mwisho wa `supabase.sql` (ukiwa na barua pepe yako) ili uwe Msimamizi Mkuu.

## Majukumu
super_admin, admin (wasimamizi), leader (kiongozi: maudhui + maombi), editor (maudhui), member, mgeni.
Wasimamizi hubadilisha maudhui moja kwa moja kwenye kila ukurasa (+ Ongeza / Hariri / Futa) na mipangilio ya kanisa kwenye Zaidi → Usimamizi.

## APK
Weka zip kwenye GitHub; workflow ya Actions hujenga `chuini-sda.apk` (angalia Artifacts).


## CHUINI SDA CHURCH — build 3.6.1 (V14.1)

### Mabadiliko ya mradi huu
- Chat: keyboard avoidance ya React Native, message body hadi herufi 10,000, picha/PDF/nyaraka/Voice Notes, signed media links, image viewer, na server-side read receipts.
- Push: Android channel mpya `chuini_alerts_v2`, sauti/mtetemo, FCM data payload na deep-link ya conversation.
- Choir: moduli ya CHUINI SDA CHOIR yenye logo mpya, maombi ya uanachama, orodha ya wanachama, katiba, mipango/sheria 2026, ratiba, fedha, nyimbo na matangazo.
- Kwaya v2: Msimamizi Mkuu huteua Mwenyekiti; Mwenyekiti huteua viongozi wengine wa Katiba (Mratibu, Makatibu, Nidhamu, Mambo ya Kiroho, Muhazini, Mawasiliano, Mtunza Muda, Mavazi na Mwalimu wa Muziki); mabadiliko yanapitia RPCs na audit log; push za Kwaya hutumwa kwa wanakwaya walio hai kulingana na lugha ya token.

### Mpangilio wa SQL
Kwa hifadhidata mpya kabisa, anzisha schema ya msingi kwa `supabase.sql` kwanza. Kwa hifadhidata ambayo tayari ina app na data, usirudie `supabase.sql`; endelea na migrations zinazofuata.

1. Endesha `supabase/setup_v6.sql`, `setup_v7.sql`, `setup_v8.sql`, `setup_v10.sql`, kisha `setup_v11.sql` kwa mpangilio uliokuwepo.
2. Endesha `supabase/setup_v12.sql` kwa Chat media, read receipts na deep-link.
3. Endesha `supabase/chuini_kwaya_setup.sql`.
4. Endesha `supabase/chuini_kwaya_v2.sql`.
5. Endesha `supabase/chuini_kwaya_seed_2026.sql` kujaza katiba na mwongozo wa mwaka 2026.

**Usiendeshe SQL za Kwaya kabla ya `setup_v11.sql`**, kwa sababu zinatumia `audit_write`, `send_push` na `my_role` za app.

### Firebase / Push
- Weka `google-services.json` sahihi ya Android kwenye root ya mradi wakati wa build. Haijajumuishwa kwenye ZIP kwa sababu ni ya mradi binafsi.
- Hakikisha `PUSH_SECRET` kwenye Supabase Edge Function Secrets inalingana na siri `push_secret` kwenye Supabase Vault. Usihifadhi siri hiyo kwenye GitHub.
- Deploy Edge Function `send-push` baada ya kusasisha.
- Android channel ya zamani `default` haihitaji kufutwa; app sasa hutumia `chuini_alerts_v2`.

### Build
`npm install` kisha `npm run typecheck`, `npm test`, na `npm run build:apk` ndani ya Docker kulingana na `Dockerfile.android`. Build ya APK inahitaji Android SDK na network ya kupakua dependencies. GitHub Actions workflow `Build APK` huendeshwa kwa push kwenda `main` au kwa `Actions > Build APK > Run workflow`; APK itaonekana kwenye Artifacts. Saini APK kwa GitHub Secrets zilizopo `KEY_ALIAS`, `KEYSTORE_PASSWORD`, na `KEYSTORE_BASE64` (majina haya yabaki yaleyale). `GOOGLE_SERVICES_JSON` ni ya hiari kwa Firebase/FCM; bila hiyo APK bado hujengwa lakini native FCM haitasajili token.

### Usalama muhimu
Faili za awali `setup_v8.sql` na `setup_v10.sql` zilikuwa na webhook secret iliyowekwa moja kwa moja. Thamani hiyo imeondolewa kwenye nakala hii na kubadilishwa na placeholder; `setup_v11.sql` ndiyo hutumia Vault. Ikiwa SQL ya zamani yenye secret halisi ilishawahi kuwekwa kwenye repository inayoweza kuonekana na wengine, tengeneza `PUSH_SECRET` mpya na usasishe Vault pamoja na Edge Function Secrets.

### Kupata APK kupitia GitHub
1. Fungua ZIP iliyotolewa na utoe **yaliyomo yote kwenye mzizi (root) wa repository** ili `App.tsx`, `package.json` na `.github/` viwe moja kwa moja kwenye root.
2. Usibadilishe wala kufuta GitHub Secrets zilizopo: `KEY_ALIAS`, `KEYSTORE_PASSWORD`, `KEYSTORE_BASE64`. Workflow huzitumia kusaini APK kwa keystore ileile.
3. Push kwenda branch `main`, au fungua `Actions` → `Build APK` → `Run workflow`.
4. Baada ya workflow kufanikiwa, fungua run husika → `Artifacts` → pakua `chuini-sda-church-v14-apk-...`.

Toleo hili limepandishwa kuwa `3.6.1` / Android `versionCode 13` ili APK iweze kusasisha build ya awali yenye `versionCode 12`. Hifadhi keystore ileile iliyotumika kusaini app iliyopo; usibadilishe signing key.
