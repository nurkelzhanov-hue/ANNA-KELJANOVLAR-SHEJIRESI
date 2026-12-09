# SHEJIRE — Qáwipsizlik qollanbası

## 1. Sayt ózi ne qorǵaydı (kodta islengen)
| Qáwip | Qorǵaw |
|---|---|
| Zıyanlı kod kirgiziw (XSS) | Barlıq tekst `textContent` penen shıǵadı. Derek ishindegi `javascript:` siltemeler, jaramsız súwret siltemeleri, `__proto__` sıyaqlı qáwipli kalitler **alıp taslanadı** (`safe.js`). Eski kodta `javascript:` silteme bar edi, tuwrılandı. |
| Brauzerdi basqa saytqa bayladırıw | **Content-Security-Policy**: tek ózińiz, Supabase, Telegram hám jsdelivr (Supabase kitapxanası) kodı isleydi. Basqa script, forma, plugin tıyılǵan. |
| Basqa sayt ishine kirgizip aldaw (clickjacking) | `guard.js`: sayt tek Telegram ishinde kadrǵa ashıladı. |
| Jaramsız fayl / virus | Importlanǵan hám júklengen súwret canvas arqalı **qayta jasaladı**: ishine jasırılǵan kod qalmaydı. Tek JPEG/PNG/WebP/GIF, 2,5 MB shekem. SVG tıyılǵan. |
| Silteme arqalı ıqtıyarsız maǵlıwmat qosıw | Kóriw siltemesi hám import fayl dúzilisi tekseriledi, kólemi sheklengen. |
| Álsiz parol | Keminde 10 belgi, hárip hám san; ápiwayı parollar (1234567890) tıyılǵan. |
| Telegram arqalı basqa adam bolıp kiriw | Tek haqıyqıy Telegram ishinde; maǵlıwmat imzası serverde tekseriledi; 1 saat shegi (baylanıs ushın 10 minut). |
| Siltemeden basqa adamnıń sessiyası | Telegram ID sáykes kelmese sessiya toqtatıladı. |

## 2. Serverde (Supabase) qorǵaw
`supabase/security.sql` ti **bir ret** Run etiń (SQL Editor). Ol:
- Adminlikti email ornına **akkaunt ID** menen baylaydı (tosınnan admin bolıp alıw múmkin emes);
- Jalǵan `tg…@telegram.shejire.example` emaili menen dizimnen ótiwdi toqtatadı;
- Súwret, shejire, parol, habarlandırıw **kólemin** sheklewge qoyadı;
- **Kvota**: bir adam 30 shejire, 1500 súwret, 100 paydalanıwshı qosa aladı;
- **Jurnal** jazadı: shejire óshiriw, ruxsat beriw/alıw, bloklaw. Admin panelinde «Sońǵı háreketler» bar.

Run etkennen keyin **admin panelińiz ashılıp turǵanın tekseriń**. Ashılmasa, SQL Editor-de mınanı júrgiziń:
```sql
insert into public.app_admins(user_id) select id from auth.users where lower(email)='nurkelzhanov@gmail.com' on conflict do nothing;
```
Edge Function `tg-auth` kodın da jańalań (`tg-auth-index.ts`): jańa akkauntlar belgilenedi.

## 3. Supabase sazlawları (qolda, 5 minut)
1. **Authentication → Sign In / Providers → Email:** minimum parol uzınlıǵı **10**, «Require letters and digits» qosıń.
2. **Authentication → Rate Limits:** kiriw hám email sanın tómenletiń (mısalı, saatına 30 kiriw).
3. **Authentication → Attack Protection:** CAPTCHA (hCaptcha yamasa Cloudflare Turnstile) qosıw múmkin. Jańa dizimnen ótiwdi roboltardan qorǵaydı.
4. **Authentication → URL Configuration:** Site URL hám Redirect URLs tek ózińizdiń sayt mánzili bolsın.
5. Paydalanılmaytuǵın Providers (Google, Apple…) **óshirilgen** bolsın.
6. **Project Settings → API:** `service_role` hám `secret` kilt **hesh jerge** jazılmasın (GitHub, chat, config.js).

## 4. Eń áhmiyetlisi: akkauntlardı qorǵaw
Hakerler kóbinese saytqa emes, **sizdiń akkauntlarǵa** hújim jasaydı. Admin akkauntı buzılsa, hámme maǵlıwmat ashıladı.
- **2 basqıshlı tekseriw (2FA)** qosıń: Gmail (`nurkelzhanov@gmail.com`), GitHub, Supabase, Telegram (Settings → Privacy → Two-Step Verification).
- Admin ushın **uzın, ayrıqsha parol** (16 belgi hám artıq), basqa jerde paydalanılmaǵan. Parol menejeri paydalanıń.
- **Fishing:** Supabase, GitHub, BotFather atınan kelgen shubalı hat siltemelerin ashpań.
- **BOT_TOKEN** tek Supabase Secrets ishinde. Eger ol ekranda, chatta yamasa GitHub-ta kórinip qalsa, **dárhal** BotFather-de `/revoke` basıp, jańa tokendi Supabase-ke qoyıń.

## 5. GitHub
- Repoǵa tek `site/` fayllar júklenedi. `private/`, `supabase/`, SQL hám sırlar **júklenbeydi**.
- GitHub 2FA, **Secret scanning** (Settings → Code security) qosıń.
- Repoǵa kim qosıldı: Settings → Collaborators. Bóten adam bolmasın.
- Eger aldın shańaraq derekleri (Keljanov fayllar, fotolar) repoǵa júklengen bolsa: olar tariyxta qaladı. Repo-nı jańadan dúziń.

## 6. Rezerv nusqa (backup)
Supabase bepul tarifte tolıq tiklew joq. Hár ay: **Shejireni bólisiw → Faylın júklep alıw** (fotolar menen) hám faylıńızdı telefonıńızdan tısqarı jerde saqlań.

## 7. Qáwip belgisi bolsa
1. Admin panelinde shubalı adamdı **bloklań**; «Sońǵı háreketler» di qarań.
2. Parolıńızdı ózgertiń, Supabase-te **Authentication → Users → Sign out all sessions**.
3. `BOT_TOKEN` hám Supabase kiltlerin almastırıń.
4. Maǵlıwmat buzılǵan bolsa, rezerv fayldan qaytarıń.

## 8. Sheklewler (ashıq aytıw)
- Bul sayt GitHub Pages-te: **HTTP bas hárip** (HSTS, X-Frame-Options) qoyıp bolmaydı. Ónimdi arttırıw ushın Cloudflare (bepul) arqalı jalǵań. Ol DDoS-tan da qorǵaydı.
- Supabase kitapxanası jsdelivr-ten júkleniwi sebepli onıń ishki tekseriw kodı (SRI) qosılmaǵan. Versiya qatań belgilengen (2.58.0).
- «Redaktor» hám «Qosıwshı» rolleri pútkil shejirege jazıw huquqı bar. Isenimli adamlarǵa ǵana beriń.
- Hesh qanday sayt 100 % qorǵalǵan bolmaydı; joqarıdaǵı 4-bólim (akkauntlar) eń áhmiyetlisi.
