# SHEJIRE v2 — serverli versiya

Aldınǵı versiyada barlıq maǵlıwmat **bir brauzerdiń ishinde** turatuǵın edi (server joq). Sol sebepten akkauntlar aralasıp, «basqa adam kórmesin» degen qaǵıydanı támiyinlew múmkin emes edi. Endi maǵlıwmat **Supabase** serverinde saqlanadı, qorǵaw baza dárejesinde (RLS) isleydi.

## Papkalar
- `site/` — GitHub Pages-qa júklenetuǵın sayt (tek usı papka).
- `supabase/schema.sql` — baza (kesteler, ruxsatlar, admin).
- `supabase/functions/tg-auth/` — Telegram arqalı kiriw.
- `supabase/security.sql` — qáwipsizlik qosımshası (schema.sql dan keyin Run).
- `SECURITY.md` — qáwipsizlik qollanbası.
- `private/keljanov-seed.shejire.json` — Keljanovlar shejiresi (fotolar menen). **GitHub-qa JÚKLEMEŃ.**

## Ornatıw (bir ret)
1. **supabase.com** → New project. Keyin **SQL Editor** → `supabase/schema.sql` mazmunın qoyıp **Run**.
2. **Authentication → Providers → Email**: «Confirm email» **qosıq** tursın (admin xavipsizligi usıǵan baylanıslı). **Authentication → URL Configuration**: Site URL = saytıńızdıń silteme (`https://<login>.github.io/<repo>/`).
3. **Project Settings → API**: `Project URL` hám `anon public` keydi `site/config.js` ishine jazıń. (`service_role` keydi hesh qashan jazbań.)
4. Telegram ushın (Supabase CLI):
   ```
   supabase link --project-ref <ref>
   supabase secrets set BOT_TOKEN=<BotFather bot tokeni>
   supabase functions deploy tg-auth --no-verify-jwt
   ```
5. `site/` ishindegi fayllardı GitHub-qa júkleń (GitHub Pages), BotFather-de Web App URL = sol silteme.
6. **Admin:** `nurkelzhanov@gmail.com` penen dizimnen óting, emailińizdi tastıyıqlań, kiriń — menyuda **Admin paneli** payda boladı.
7. **Keljanovlar shejiresi:** admin bolıp kirip, Admin paneli → «Fayldan shejire júklew» → `private/keljanov-seed.shejire.json`.

## Ruxsat modeli
| Rol | Ne isley aladı |
|---|---|
| Admin (`nurkelzhanov@gmail.com`) | Hámme paydalanıwshı hám shejire: kóredi, bloklaydı, óshiredi, iyesin ózgertedi |
| Iyesi | Óz shejiresin tolıq basqaradı, basqalarǵa ruxsat beredi |
| Redaktor / Qosıwshı / Kóriwshi | Pútkil shejire boyınsha (ózgertedi / qosadı / tek kóredi) |
| **Óz maǵlıwmatın kirgiziwshi** | Shejireni kóredi, **tek óz kartochkasın** ózgerte aladı (atı, sánesi, ornı, fotosı, ómirbayanı). Baylanıslardı, basqa adamlardı ózgerte almaydı |

«Óz maǵlıwmatın kirgiziw» ruxsatın iyesi hár adamǵa email, @username yamasa Telegram ID boyınsha beredi (**Bólisiw** beti). Ruxsat alǵan adam óz **jaqın tuwısqanlarına** (ata-ana, joldas, aǵa-ini, bala) sol usıl menen ruxsat bere aladı — olar da tek óz kartochkasın toltıradı.
Basqa adam kirgende sizdiń shejireńiz **kórinbeydi** — server ruxsatsız maǵlıwmat bermeydi.

## Eskertiw
- Redaktor / Qosıwshı rolleri pútkil shejirege jazadı; tek «óz maǵlıwmatın kirgiziwshi» roli serverde kartochka dárejesinde qatań sheklengen.
- «Silteme arqalı kóriw» (standart sóndirilgen) shejireni siltemeniń ishine jazadı — bunı qosqanda silteme alǵan hárkim kóre aladı.
- Eski GitHub repo ashıq bolsa, aldın júklengen `keljanov.js` hám fotolar tariyxta (history) qaladı: repo-nı jabıq qılıń yamasa jańa repo dúziń.
- «Qan tuwıs» ornına shejirede **«Shańaraq ulı / Shańaraq qızı»** sózi qollanıldı (`engine.js` → `KIND_NAMES`).


## Qosımsha sazlawlar (tájiriybede tabılǵan máseleler)
**1. Dizimnen ótiw «Kóp urınıs boldı» dep turǵanda.** Supabase-tiń ózgeshe emaili saatına tek bir neshe hat jiberedi. Sheshimi: Authentication → Sign In / Providers → Email → **«Confirm email» sóndiriń**. Dizimnen ótken adam birden kiredi, hat kerek emes. (Admin akkauntı aldın jaratılıp bolǵan bolıwı shárt.)

**2. Parol tiklew haty kelmese.** Authentication → **SMTP Settings** → Enable custom SMTP: Host `smtp.gmail.com`, Port `465`, User `nurkelzhanov@gmail.com`, Password = Google **App password** (Google akkaunt → Qáwipsizlik → 2 basqıshlı tekseriw → App passwords), Sender email = sol email, Sender name = SHEJIRE. Keyin Authentication → Rate Limits ten hat sanın kóteriń. Hatlar «Spam» papkasına túsiwi múmkin.

**3. Telegram arqalı kiriw («Edge Function» qátesi).** Supabase → Edge Functions → Deploy a new function → Via Editor → atı `tg-auth` → `supabase/functions/tg-auth/index.ts` mazmunın qoyıp Deploy. Funkciya sazlawlarında **Enforce JWT verification** sóndirilsin. Edge Functions → Secrets → `BOT_TOKEN` = @BotFather bergen token.
