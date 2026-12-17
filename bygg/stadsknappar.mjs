/**
 * Stadsknappar — en knapp per stad, direkt till rätt tidstyp
 * ==========================================================
 *
 * Bakgrund: prislistan och tjänstesidorna länkade till patient.nus gamla
 * tjänstekalendrar (t.ex. 44752d1b… för fertilitetsutredning). Där måste
 * patienten först välja stad och tjänst själv. Linnea har tagit fram
 * direktlänkar per stad och tidstyp (24 november 2026), samma som
 * bokningssidan använder.
 *
 * Jonnas beslut 2 december 2026: "så enkelt och snyggt som möjligt för
 * användaren". Därför:
 *   – finns tjänsten i båda städerna blir knappen två knappar,
 *     "Boka i Stockholm" och "Boka i Göteborg", sida vid sida (på smal
 *     skärm under varandra), med samma utseende som originalet;
 *   – finns tjänsten i en stad byts bara adressen, texten står kvar;
 *   – Intralipid på helg bokas inte i kalendern (öppnas på förfrågan),
 *     så den knappen blir "Ring 010 190 36 90".
 *
 * Varje sida har en exakt lista över sina länkar, i den ordning de står.
 * Stämmer inte antalet med listan stoppas bygget: då har designen ändrats
 * och listan måste ses över, hellre än att en knapp leder fel.
 *
 * Länkarnas ursprung: tabellen i claude/bokningssidan-forslag-a-2026-11-24.md
 * (projektet) och BOKNING i bygg-bokasidan.mjs.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { KLINIKER } from "./kliniker.mjs";

/* Tidböckerna (en per klinik) står i data/kliniker.json. */
/* typ 0 = tidboken utan förvald tidstyp (#step-1), där patienten väljer själv. */
const lank = (tidbok, typ) => typ
  ? `https://patient.nu/portal/public/calendar/${tidbok}/${typ}#step-3`
  : `https://patient.nu/portal/public/calendar/${tidbok}#step-1`;

/* Tidstyper per tjänst och klinik (Linnea 24/11). Nyckeln är klinikens id
   i data/kliniker.json. En ny klinik får en egen nyckel per tjänst den har;
   den syns först när kliniken är "synlig". */
const T = {
  fert:        { sthlm: 10292, gbg: 10168 },
  immun:       { sthlm: 10311, gbg: 10147 },
  sperma:      { sthlm: 10305, gbg: 10162 },
  spermaDna:   { sthlm: 12529 },
  /* Ny direktlänk från Linnea 3/12 (12546 gav serverfel sedan 2/12). */
  spermaOx:    { gbg: 12350 },
  bm:          { sthlm: 10300, gbg: 12375 },
  telefonBm:   { sthlm: 10306, gbg: 12371 },
  telefonLak:  { sthlm: 10307 },
  utland:      { sthlm: 10308, gbg: 12376 },
  intralipid:  { sthlm: 10299, gbg: 10149 },
  ivig:        { sthlm: 10304, gbg: 10156 },
  multivitamin:{ sthlm: 10319, gbg: 10171 },
  cvitamin:    { sthlm: 10317, gbg: 10169 },
  HELG: "helg",   // Intralipid helg: ring
  KVAR: "kvar",   // lämnas orörd (se kommentar vid sidan)
};

/* Gamla tjänstekalendrar som ska bort från sidorna nedan. */
const GAMLA = ["44752d1b", "57662b62", "3210099f", "690a767f", "dbd1fde4", "3eb5d1d9", "290c221b"];

/* Per sida: länkarna till gamla kalendrar, i ordning. */
export const SIDOR = {
  "pages/prislista.html": [
    T.fert, T.immun,
    T.bm, T.telefonBm, T.telefonLak,
    T.sperma, T.spermaOx, T.spermaDna,
    T.utland,
    T.intralipid, T.HELG, T.ivig, T.multivitamin, T.cvitamin,
    T.bm,                       // "Osäker på vad du ska boka?" → Boka konsultation
  ],
  "pages/fertilitetsutredning.html": [T.fert, T.sperma, T.fert],
  "pages/fertilitet-efter-40.html": [T.fert],
  "pages/immunsuppression.html": [T.immun, T.intralipid, T.immun, T.intralipid],
  "pages/spermaprov.html": [T.sperma, T.spermaOx, T.spermaDna],
  /* Den allmänna knappen "Boka vitamindropp" gäller båda vitamindroppen
     och kan inte peka på en tidstyp; den står kvar på dropptidboken där
     patienten väljer själv. Korten nedanför har varsin direktknapp. */
  "pages/nyhet-dropp.html": [T.cvitamin, T.multivitamin, T.KVAR],
  "pages/provtagning-infor-behandling-utomlands.html": [T.utland, T.utland],
  "pages/fertilitetplus-x-utlandsbehandling.html": [T.utland, T.utland],
};

const ANKARE = /<a\b([^>]*?)\bhref="(https:\/\/patient\.nu\/portal\/public\/calendar\/([0-9a-f]{8})[^"]*)"([^>]*)>([\s\S]*?)<\/a>/g;

/** Byter den synliga texten i ett ankares innehåll, behåller ikoner. */
function nyText(inre, text) {
  let bytt = false;
  return inre.replace(/(^|>)([^<]+)(?=<|$)/g, (m, fore, t) => {
    if (bytt || !t.trim()) return m;
    bytt = true;
    return fore + t.replace(t.trim(), text);
  });
}

function stil(attr, extra) {
  if (/\bstyle="/.test(attr)) return attr.replace(/\bstyle="([^"]*)"/, (m, s) => `style="${s.replace(/;?\s*$/, ";")}${extra}"`);
  return `${attr} style="${extra}"`;
}

/* De synliga kliniker som har tjänsten, i sajtens ordning. */
const klinikerFor = (t) => KLINIKER.filter((k) => t[k.id] !== undefined);

function stadsknappar(attr, inre, kliniker, t) {
  const block = /display\s*:\s*block/.test(attr);
  const knapp = (url, text) =>
    `<a ${stil(attr, "flex:1 1 auto;text-align:center;white-space:nowrap;margin:0").trim()} href="${url}">${nyText(inre, text)}</a>`;
  return `<span class="fp-stader" style="display:${block ? "flex" : "inline-flex"};flex-wrap:wrap;gap:8px;max-width:100%;vertical-align:middle">`
    + kliniker.map((k) => knapp(lank(k.tidbok, t[k.id]), `Boka i ${k.namn}`)).join("")
    + `</span>`;
}

export async function byggStadsknappar(ut) {
  const rapport = [];
  for (const [fil, lista] of Object.entries(SIDOR)) {
    const full = path.join(ut, fil);
    let html;
    try { html = await fs.readFile(full, "utf8"); } catch { throw new Error(`stadsknappar: ${fil} finns inte`); }
    let i = 0;
    const ny = html.replace(ANKARE, (m, fore, href, kal, efter, inre) => {
      if (!GAMLA.includes(kal)) return m;
      const t = lista[i++];
      if (t === undefined) return m; // räknas nedan och stoppar bygget
      if (t === T.KVAR) return m;
      const attr = (fore + " " + efter).replace(/\s+/g, " ").trim();
      if (t === T.HELG) {
        const a = attr.replace(/\s*\btarget="[^"]*"/, "").replace(/\s*\brel="[^"]*"/, "").trim();
        return `<a ${a} href="tel:+46101903690">${nyText(inre, "Ring 010 190 36 90")}</a>`;
      }
      const kliniker = klinikerFor(t);
      if (!kliniker.length) throw new Error(`stadsknappar: ${fil} har en tjänst som ingen synlig klinik har`);
      if (kliniker.length > 1) return stadsknappar(attr, inre, kliniker, t);
      return `<a ${attr} href="${lank(kliniker[0].tidbok, t[kliniker[0].id])}">${inre}</a>`;
    });
    if (i !== lista.length) {
      throw new Error(`stadsknappar: ${fil} har ${i} länkar till gamla kalendrar, listan väntar sig ${lista.length}. Designen har ändrats – se över SIDOR i bygg/stadsknappar.mjs.`);
    }
    await fs.writeFile(full, ny, "utf8");
    rapport.push({ fil, antal: i });
  }
  return rapport;
}
