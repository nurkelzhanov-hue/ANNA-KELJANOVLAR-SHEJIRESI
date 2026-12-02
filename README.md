# SHEJIRE — Qaraqalpaq miyras platforması

Qaraqalpaq xalqınıń ata-babalar tariyxın, milliy naǵısların hám shańaraq shejiresin saqlaytuǵın platforma.
Sayt hám Telegram Mini App bolıp isleydi. Server kerek emes (statik sayt).

## Bólimler
Bas bet · Dizimnen ótiw · Kiriw · Shejirem (aǵash hám dizim) · Shańaraq aǵzaları · Adam profili ·
Jańa adam qosıw (qádembe-qádem hám bir bette) · Foto arxiv · Tariyxıy waqıyalar · Maǵlıwmatlar hám derekler ·
Jeke profil · Sazlawlar · Habarlandırıwlar · Shejireni bólisiw · Qáwipsizlik · Tuwıslıqtı anıqlaw · Kóriw siltemesi

## Fayllar
Barlıq fayllar bir papkada (GitHub-qa júklew ańsat bolıwı ushın):
`index.html`, `app.css`, `orn.js`, `store.js`, `engine.js`, `ui.js`, `pages1.js`, `pages2.js`, `pages3.js`, `main.js`,
`keljanov.js` (Anna Keljanovlar shejiresi) hám adamlardıń súwretleri (`*.webp`).

## Maǵlıwmatlar qayerde saqlanadı
Házirgi versiyada barlıq maǵlıwmat paydalanıwshınıń qurılmasında (brauzerdiń IndexedDB yadında) saqlanadı.
Parollar PBKDF2 arqalı shifrlanadı. Basqa qurılmaǵa ótkeriw ushın: Sazlawlar → «Shejireni eksport etiw» → jańa qurılmada «Fayldan júklew».

Server (Supabase yamasa Firebase) qosılǵanda tek `js/store.js` almastırıladı — betler ózgermeydi.
Sonda akkauntlar, ruqsatlar hám shejireler barlıq qurılmalarda birdey isleydi.

## Internetke shıǵarıw (GitHub Pages)
1. GitHub-ta jańa repo ashıń (mısalı `shejire`).
2. Usı papkanıń ishindegi barlıq fayllardı júkleń.
3. Settings → Pages → Branch: `main`, papka: `/ (root)` → Save.
4. Silteme: `https://<login>.github.io/shejire/`

## Telegram Mini App
1. @BotFather → `/newapp` → bottı saylań → Web App URL: joqarıdaǵı silteme.
2. Menyu túymesi ushın: `/setmenubutton` → sol silteme.
Telegram ishinde ashılǵanda paydalanıwshı avtomat kiredi (Telegram akkauntı arqalı).

BY KELJANOV NURMUXAMMEDDIN
