# Ladies and Gents

Zártkörű, elegáns est személyes meghívókkal: 2027. január 15., 18:00 · 9025 Győr, Kossuth utca 12. (behajtás a Bercsényi liget felőli nagykapun). Önálló statikus GitHub Pages oldal (main ág / gyökér).

- **Meghívó:** minden vendég saját linket kap (`?m=<token>`). Link nélkül az oldal csak a zárt ajtót mutatja.
- **Admin:** `admin.html` – vendégek meghívása, személyes linkek és kész meghívó üzenetek másolása, az est adatai, ki nyitotta meg, ki jön, a meghívó szövegei, társszervezők, CSV export.
- **Háttér:** Google Apps Script webapp egy privát Google Táblázat mellett (`event.json` → `sheetUrl`). Az admin kulcs a Script Properties `ADMIN_KEY` értéke.
- **E-mail értesítés:** FormSubmit (`event.json` → `formId`), minden visszajelzésnél. Nem kritikus: a válasz a táblázatban akkor is megvan.

Vendégadatok és titkos kulcsok nincsenek ebben a repóban.
