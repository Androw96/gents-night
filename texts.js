/* A meghívó összes szövege egy helyen. Az admin „Szövegek” része ebből épül fel,
   a mentett változtatások a Google Táblázat „Szövegek” lapjára kerülnek.
   Típusok: text (alap), attr (mező helyőrző), dyn (szkript használja). */
(function () {
  const G = (group, items) => items.map(([k, label, d, type, vars]) => ({ k, group, label, d, type: type || 'text', vars: vars || '' }));
  const TEXTS = [
    ...G('Fejléc és nyitókép', [
      ['page.title', 'Böngészőfül címe (link nélkül)', 'Ladies and Gents', 'dyn'],
      ['page.title.guest', 'Böngészőfül címe (meghívóval)', '{név} · Ladies and Gents', 'dyn', '{név}'],
      ['brand.tag', 'Logó melletti felirat', 'PRIVATE INVITATION'],
      ['brand.edition', 'Jobb felső felirat', 'LADIES AND GENTS'],
      ['hero.eyebrow.closed', 'Kis felirat a cím fölött (link nélkül)', 'AN EVENING FOR LADIES & GENTLEMEN', 'dyn'],
      ['hero.eyebrow.invited', 'Kis felirat a cím fölött (meghívóval)', 'PERSONAL INVITATION', 'dyn'],
      ['hero.title', 'Főcím', 'Ladies and Gents'],
      ['hero.caption', 'Sor a dátum alatt', 'Egy elegáns este, kiváló társaságban.'],
      ['hero.lede', 'Megszólítás a doboz fölött (személyes linkkel)', 'Kedves {név}, a helyed az asztalnál már vár.', 'dyn', '{név}'],
      ['open.lede', 'Megszólítás a doboz fölött (közös linkkel)', 'Szeretettel várunk egy elegáns estére.', 'dyn'],
      ['hero.tiny', 'Kis felirat a doboz alatt', 'JÓ TÁRSASÁGBAN MINDIG JÓK A LAPOK.']
    ]),
    ...G('Zárt ajtó (link nélkül vagy hibás linkkel)', [
      ['door.none.title', 'Link nélkül: cím', 'Csak meghívóval', 'dyn'],
      ['door.none.text', 'Link nélkül: szöveg', 'Ez egy zártkörű est. Az ajtó a személyes meghívó linkjével nyílik, amit a szervezőtől kaptál.', 'dyn'],
      ['door.unknown.title', 'Ismeretlen link: cím', 'Ismeretlen meghívó', 'dyn'],
      ['door.unknown.text', 'Ismeretlen link: szöveg', 'Ezt a meghívót nem találjuk. Ellenőrizd, hogy a teljes linket nyitottad-e meg, vagy kérj újat a szervezőtől.', 'dyn'],
      ['door.error.title', 'Betöltési hiba: cím', 'Hiba', 'dyn'],
      ['door.error.text', 'Betöltési hiba: szöveg', 'A meghívót most nem sikerült betölteni. Próbáld újra pár perc múlva.', 'dyn']
    ]),
    ...G('Meghívó doboz', [
      ['env.admit', 'Felirat a kártya tetején', 'YOU ARE INVITED'],
      ['env.sub', 'Felirat a név alatt (kártyán)', 'Ladies and Gents'],
      ['env.guest', 'Név helyett a kártyán (közös linkkel)', 'Kedves Vendégünk', 'dyn'],
      ['seal.word', 'Doboz közepén lévő jelvény felirata', 'L&G'],
      ['seal.detail', 'Jelvény kis felirata', 'PRIVATE CLUB'],
      ['env.open', 'Gomb a meghívó tetején (a visszajelzéshez görget)', 'JELEZZ VISSZA'],
      ['env.opened', 'Nyitó gomb kinyitás után', 'A MEGHÍVÓD', 'dyn']
    ]),
    ...G('Meghívó szöveg', [
      ['inv.eyebrow', 'Kis felirat', 'SZERETETTEL MEGHÍVUNK'],
      ['inv.title', 'Nagy cím', 'Ladies and Gents'],
      ['inv.greeting', 'Megszólítás (dőlt, személyes linkkel)', 'Kedves {név}!', 'dyn', '{név}'],
      ['inv.greeting.open', 'Megszólítás (dőlt, közös linkkel)', 'Kedves Vendégünk!', 'dyn'],
      ['inv.text', 'Bevezető szöveg', 'Egy este, ahol a tét a jó hangulat.\nFoglalj helyet az asztalnál — a többit hozzuk mi.'],
      ['inv.plus', 'Ha hozhat partnert (személyes linkkel)', 'A meghívód két főre szól: a partnered is szeretettel várjuk.', 'dyn'],
      ['inv.plus.open', 'Partner (közös linkkel)', 'Partnered is szeretettel várjuk: a visszajelzésnél add meg a nevét.', 'dyn']
    ]),
    ...G('Időpont, helyszín, dress code', [
      ['when.label', 'Mező: időpont', 'MIKOR'],
      ['when.time', 'Kezdés formátuma', '{idő}-tól', 'dyn', '{idő}'],
      ['when.tbd', 'Ha még nincs dátum', 'Hamarosan', 'dyn'],
      ['where.label', 'Mező: helyszín', 'HOL'],
      ['where.map', 'Térkép link', 'TÉRKÉP ↗'],
      ['dress.label', 'Mező: dress code', 'DRESS CODE'],
      ['dress.title', 'Dress code röviden', 'Öltözz ki!'],
      ['dress.text', 'Dress code magyarázat', 'Elegáns esemény lesz.']
    ]),
    ...G('Az este lapjai', [
      ['prog.eyebrow', 'Kis felirat', 'AZ ESTE LAPJAI'],
      ['prog.heading', 'Cím', 'All in for a good night.'],
      ['prog.1.title', 'Első kártya címe', 'Poker'],
      ['prog.1.text', 'Első kártya szövege', 'Egy kis blöff.\nEgy nagy sztori.'],
      ['prog.2.title', 'Második kártya címe', 'Blackjack'],
      ['prog.2.text', 'Második kártya szövege', 'Még egy lap?\nA döntés a tiéd.'],
      ['prog.3.title', 'Harmadik kártya címe', 'Koktélok'],
      ['prog.3.text', 'Harmadik kártya szövege', 'Rázva vagy keverve?\nKoccintsunk az estére.']
    ]),
    ...G('Visszajelzés űrlap', [
      ['rsvp.eyebrow', 'Kis felirat', 'A TE HELYED AZ ASZTALNÁL'],
      ['rsvp.heading', 'Cím első sora', 'Számíthatunk'],
      ['rsvp.heading2', 'Cím második sora (dőlt, arany)', 'rád?'],
      ['rsvp.text', 'Szöveg a cím alatt', 'Jelezz vissza, hogy tudjunk készülni.\nElegáns esemény lesz — öltözz ki!'],
      ['rsvp.name', 'Név mező (közös linkkel)', 'Neved'],
      ['rsvp.name.ph', 'Név mező példaszövege', 'Ahogy szólíthatunk', 'attr'],
      ['rsvp.email', 'E-mail mező (közös linkkel)', 'E-mail-címed'],
      ['rsvp.email.ph', 'E-mail mező példaszövege', 'nev@email.hu', 'attr'],
      ['rsvp.attend', 'Kérdés', 'Ott leszel?'],
      ['rsvp.yes', 'Igen gomb', 'Igen, számítsatok rám!'],
      ['rsvp.no', 'Nem gomb', 'Ezúttal kihagyom'],
      ['rsvp.plus', 'Partner kérdés', 'Hozod a partnered?'],
      ['rsvp.plus.no', 'Partner: nem', 'Egyedül jövök'],
      ['rsvp.plus.yes', 'Partner: igen', 'Partnerrel jövök'],
      ['rsvp.plus.name', 'Partner neve mező', 'A partnered neve'],
      ['rsvp.plus.ph', 'Partner neve mező példaszövege', 'pl. Kovács Anna', 'attr'],
      ['rsvp.notes', 'Megjegyzés mező', 'Van valami, amit tudnunk kell?'],
      ['rsvp.optional', 'Megjegyzés mező kiegészítése', '(opcionális)'],
      ['rsvp.notes.ph', 'Megjegyzés mező példaszövege', 'Kérés, kérdés vagy bármi, amit megosztanál…', 'attr'],
      ['rsvp.consent', 'Hozzájárulás', 'Hozzájárulok, hogy a szervező a válaszomat és a megjegyzésemet az est szervezéséhez kezelje.'],
      ['rsvp.submit', 'Küldés gomb', 'VISSZAJELZÉS KÜLDÉSE']
    ]),
    ...G('Visszajelzés üzenetek', [
      ['msg.closed.form', 'Ha a visszajelzés zárva van', 'A visszajelzés most szünetel. Hamarosan újra megnyílik.', 'dyn'],
      ['msg.name', 'Hiányzik a név', 'Írd be a neved.', 'dyn'],
      ['msg.email', 'Hibás e-mail-cím', 'Adj meg egy érvényes e-mail-címet.', 'dyn'],
      ['msg.partner', 'Hiányzik a partner neve', 'Írd be a partnered nevét is.', 'dyn'],
      ['msg.consent', 'Nincs bepipálva a hozzájárulás', 'A küldéshez pipáld be a hozzájárulást.', 'dyn'],
      ['msg.sending', 'Küldés közben', 'Visszajelzés küldése…', 'dyn'],
      ['msg.closed', 'Küldéskor zárva', 'A visszajelzés most szünetel. Próbáld újra később.', 'dyn'],
      ['msg.busy', 'Túl sokan küldenek egyszerre', 'Sokan küldenek egyszerre. Próbáld újra pár másodperc múlva.', 'dyn'],
      ['msg.error', 'Egyéb hiba', 'Nem sikerült elküldeni. Próbáld újra, vagy szólj közvetlenül a szervezőnek.', 'dyn'],
      ['msg.network', 'Hálózati hiba', 'Hálózati hiba. Próbáld újra.', 'dyn']
    ]),
    ...G('Visszaigazolás (a visszajelzés után)', [
      ['done.title', 'Cím', 'Visszajelzésed megérkezett.'],
      ['done.yes.solo', 'Ha egyedül jön', 'Köszönjük, {név}! A helyed az asztalnál foglalva. Mentsd el az estét a naptáradba is — és ne feledd: elegáns esemény, öltözz ki!', 'dyn', '{név}'],
      ['done.yes.pair', 'Ha partnerrel jön', 'Köszönjük, {név}! Te és {partner}: két hely foglalva az asztalnál. Mentsd el az estét a naptáradba is — és ne feledd: elegáns esemény, öltözz ki!', 'dyn', '{név}, {partner}'],
      ['done.no', 'Ha nem jön', 'Köszönjük, hogy jelezted, {név}. Kár, hogy most nem jössz — ha mégis meggondolnád, itt módosíthatod a válaszod.', 'dyn', '{név}'],
      ['done.gcal', 'Google Naptár gomb', 'GOOGLE NAPTÁR ↗'],
      ['done.ics', 'Apple Naptár gomb', 'APPLE NAPTÁR · .ICS ↓'],
      ['done.edit', 'Módosítás gomb', 'MÓDOSÍTOM A VÁLASZOM'],
      ['done.editnote', 'Megjegyzés a gombok alatt', 'A válaszodat az est előtt bármikor módosíthatod ezen a linken.']
    ]),
    ...G('Lábléc és naptár', [
      ['foot.brand', 'Lábléc bal oldal', 'L&G · LADIES AND GENTS'],
      ['foot.line', 'Lábléc közép', 'Az este a társaságtól lesz különleges.'],
      ['cal.title', 'Naptárbejegyzés címe', 'Ladies and Gents', 'dyn'],
      ['cal.details', 'Naptárbejegyzés leírása', 'Poker, Blackjack, koktélok.\nDress code: elegáns — öltözz ki!', 'dyn']
    ]),
    ...G('Meghívó üzenetek (az admin másolás gombjai)', [
      ['admin.message.open', 'A közös link üzenete', 'Sziasztok! Szeretettel meghívunk titeket a Ladies and Gents estére: {időpont}, Győr, Kossuth utca 12. Poker, blackjack, koktélok — elegáns este, öltözzetek ki! Partnereteket is hozhatjátok. Itt a meghívó, kérlek, jelezzetek vissza rajta: {link}', 'dyn', '{időpont}, {link}'],
      ['admin.message', 'A másolt üzenet (személyes link)', 'Szia {név}! Szeretettel meghívunk a Ladies and Gents estére: {időpont}, Győr, Kossuth utca 12. Poker, blackjack, koktélok — elegáns este, öltözz ki! Itt a személyes meghívód, kérlek, jelezz vissza rajta: {link}', 'dyn', '{név}, {időpont}, {link}']
    ])
  ];
  const DEFAULTS = Object.fromEntries(TEXTS.map(t => [t.k, t.d]));
  let over = {};

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Egyszerű formázás: **félkövér**, sortörés.
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  const fill = (s, vars, wrap) => s.replace(/\{([^{}]+)\}/g, (m, k) => (vars && k in vars ? (wrap ? wrap(vars[k]) : vars[k]) : m));

  const T = {
    list: TEXTS,
    defaults: DEFAULTS,
    esc, rich,
    set(o) { over = o && typeof o === 'object' ? o : {}; },
    raw(k) { return k in over ? String(over[k]) : (DEFAULTS[k] ?? ''); },
    get(k, vars) { return fill(T.raw(k), vars); },
    html(k, vars, wrapTag) { return fill(rich(T.raw(k)), vars && Object.fromEntries(Object.entries(vars).map(([a, b]) => [a, esc(b)])), wrapTag ? v => `<${wrapTag}>${v}</${wrapTag}>` : null); },
    apply(root) {
      (root || document).querySelectorAll('[data-t]').forEach(el => {
        const k = el.dataset.t, v = T.raw(k);
        if (el.dataset.tAttr) { el.setAttribute(el.dataset.tAttr, v); return; }
        el.innerHTML = rich(v);
        el.hidden = !v.trim();
      });
    }
  };
  window.TC = T;
})();
